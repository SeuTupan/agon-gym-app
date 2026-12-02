import { Platform } from 'react-native';
import * as Application from 'expo-application';
import Constants from 'expo-constants';
import * as FileSystem from 'expo-file-system/legacy';
import * as IntentLauncher from 'expo-intent-launcher';

import { isNewerVersion } from '@/domain/semver';

export interface ApkUpdateCheckResult {
  hasUpdate: boolean;
  currentVersion: string;
  latestVersion: string;
  releaseNotes: string | null;
  apkDownloadUrl: string | null;
  apkName: string | null;
  error?: string;
}

interface GithubReleaseAsset {
  name: string;
  browser_download_url: string;
}

interface GithubLatestReleaseResponse {
  tag_name?: string;
  body?: string;
  assets?: GithubReleaseAsset[];
}

const DEFAULT_GITHUB_REPO = 'SeuTupan/agon-gym-app';

export function getCurrentAppVersion(): string {
  return (
    Application.nativeApplicationVersion ??
    Constants.expoConfig?.version ??
    '1.0.0'
  );
}

function getGithubRepo(): string {
  const extraRepo = (
    Constants.expoConfig?.extra as { githubRepo?: string } | undefined
  )?.githubRepo;
  return extraRepo && extraRepo.includes('/') ? extraRepo : DEFAULT_GITHUB_REPO;
}

export async function checkGithubApkUpdate(): Promise<ApkUpdateCheckResult> {
  const currentVersion = getCurrentAppVersion();
  const repo = getGithubRepo();

  try {
    const resp = await fetch(
      `https://api.github.com/repos/${repo}/releases/latest`,
      {
        headers: {
          Accept: 'application/vnd.github+json',
        },
      }
    );

    if (resp.status === 404) {
      return {
        hasUpdate: false,
        currentVersion,
        latestVersion: currentVersion,
        releaseNotes: null,
        apkDownloadUrl: null,
        apkName: null,
      };
    }

    if (!resp.ok) {
      return {
        hasUpdate: false,
        currentVersion,
        latestVersion: currentVersion,
        releaseNotes: null,
        apkDownloadUrl: null,
        apkName: null,
        error: `GitHub Releases retornou HTTP ${resp.status}.`,
      };
    }

    const data = (await resp.json()) as GithubLatestReleaseResponse;
    const latestTag = data.tag_name ?? currentVersion;
    const apkAsset = (data.assets ?? []).find((a) =>
      a.name.toLowerCase().endsWith('.apk')
    );

    const hasUpdate =
      Boolean(apkAsset?.browser_download_url) &&
      isNewerVersion(latestTag, currentVersion);

    return {
      hasUpdate,
      currentVersion,
      latestVersion: latestTag,
      releaseNotes: data.body ?? null,
      apkDownloadUrl: apkAsset?.browser_download_url ?? null,
      apkName: apkAsset?.name ?? null,
    };
  } catch (err) {
    return {
      hasUpdate: false,
      currentVersion,
      latestVersion: currentVersion,
      releaseNotes: null,
      apkDownloadUrl: null,
      apkName: null,
      error:
        err instanceof Error
          ? err.message
          : 'Sem conexão para verificar nova versão.',
    };
  }
}

export async function downloadAndInstallApk(
  apkUrl: string,
  apkName = 'agon-update.apk',
  onProgress?: (percent: number) => void
): Promise<{ ok: boolean; error?: string }> {
  if (Platform.OS !== 'android') {
    return {
      ok: false,
      error: 'A instalação direta de APK está disponível apenas no Android.',
    };
  }

  try {
    const cacheDir = FileSystem.cacheDirectory;
    if (!cacheDir) {
      return { ok: false, error: 'Diretório de cache indisponível.' };
    }

    const safeFileName = apkName.replace(/[^a-zA-Z0-9._-]/g, '_');
    const localUri = `${cacheDir}${safeFileName}`;

    const downloadResumable = FileSystem.createDownloadResumable(
      apkUrl,
      localUri,
      {},
      (progress) => {
        if (progress.totalBytesExpectedToWrite > 0 && onProgress) {
          const pct = Math.min(
            100,
            Math.round(
              (progress.totalBytesWritten /
                progress.totalBytesExpectedToWrite) *
                100
            )
          );
          onProgress(pct);
        }
      }
    );

    const result = await downloadResumable.downloadAsync();
    if (!result?.uri) {
      return { ok: false, error: 'Falha ao baixar o arquivo APK.' };
    }

    const contentUri = await FileSystem.getContentUriAsync(result.uri);
    await IntentLauncher.startActivityAsync('android.intent.action.VIEW', {
      data: contentUri,
      flags: 1, // FLAG_GRANT_READ_URI_PERMISSION
      type: 'application/vnd.android.package-archive',
    });

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : 'Não foi possível iniciar o instalador Android.',
    };
  }
}
