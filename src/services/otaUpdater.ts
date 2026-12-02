import * as Updates from 'expo-updates';

export interface OtaCheckResult {
  available: boolean;
  downloaded: boolean;
  message: string;
}

export async function checkAndFetchOtaUpdate(): Promise<OtaCheckResult> {
  if (__DEV__ || !Updates.isEnabled) {
    return {
      available: false,
      downloaded: false,
      message: 'Modo de desenvolvimento (OTA desativado localmente).',
    };
  }

  try {
    const check = await Updates.checkForUpdateAsync();
    if (!check.isAvailable) {
      return {
        available: false,
        downloaded: false,
        message: 'Nenhuma atualização OTA pendente.',
      };
    }

    const fetchRes = await Updates.fetchUpdateAsync();
    return {
      available: true,
      downloaded: Boolean(fetchRes.isNew),
      message: fetchRes.isNew
        ? 'Atualização OTA baixada e pronta para aplicar.'
        : 'Atualização verificada.',
    };
  } catch (err) {
    return {
      available: false,
      downloaded: false,
      message:
        err instanceof Error
          ? err.message
          : 'Não foi possível verificar atualização OTA.',
    };
  }
}

export async function reloadToApplyOta(): Promise<void> {
  if (__DEV__ || !Updates.isEnabled) return;
  await Updates.reloadAsync();
}
