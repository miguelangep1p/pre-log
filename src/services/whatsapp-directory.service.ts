import { getStoredValue, setStoredValue } from '@/lib/storage';

const STORAGE_KEY = 'prelog.whatsapp-directory';

type DirectoryMap = Record<string, string>;

function normalizeClientName(clientName: string) {
  return clientName.trim().toLowerCase();
}

function normalizePhoneNumber(phone: string) {
  return phone.replace(/[^\d+]/g, '').replace(/(?!^)\+/g, '');
}

function readDirectory(): DirectoryMap {
  const stored = getStoredValue(STORAGE_KEY);
  if (!stored) {
    return {};
  }

  try {
    return JSON.parse(stored) as DirectoryMap;
  } catch {
    return {};
  }
}

function writeDirectory(directory: DirectoryMap) {
  setStoredValue(STORAGE_KEY, JSON.stringify(directory));
}

export const whatsappDirectoryService = {
  getPhone(clientName: string, fallback?: string | null) {
    const stored = readDirectory()[normalizeClientName(clientName)];
    return stored ?? normalizePhoneNumber(fallback ?? '');
  },
  savePhone(clientName: string, phone: string) {
    const normalized = normalizePhoneNumber(phone);
    if (!normalized) {
      return '';
    }

    const directory = readDirectory();
    directory[normalizeClientName(clientName)] = normalized;
    writeDirectory(directory);
    return normalized;
  },
  normalizePhone(phone: string) {
    return normalizePhoneNumber(phone);
  },
};
