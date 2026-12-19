import { mkdir, writeFile } from 'node:fs/promises';
import { basename, join, resolve } from 'node:path';

export type SaveTextToFileOptions = {
  content: string;
  location: string;
  fileName: string;
};

/**
 * Saves UTF-8 text content to a file at the specified directory location and file name.
 *
 * - Validates that `location` and `fileName` are non-empty strings
 * - Rejects `fileName` values containing path separators or traversal segments
 * - Creates missing parent directories recursively before writing
 * - Returns the resolved absolute path of the written file
 */
export async function saveTextToFile({
  content,
  location,
  fileName,
}: SaveTextToFileOptions): Promise<string> {

  if (location.trim().length === 0) {
    throw new Error('File location must be a non-empty string.');
  }

  if (fileName.trim().length === 0) {
    throw new Error('File name must be a non-empty string.');
  }

  if (basename(fileName) !== fileName || fileName === '.' || fileName === '..') {
    throw new Error('File name must not contain path separators or traversal segments.');
  }

  const directoryPath = resolve(location);
  const filePath = join(directoryPath, fileName);

  await mkdir(directoryPath, { recursive: true });
  await writeFile(filePath, content, 'utf8');

  return filePath;

}

export type SaveJsonToFileOptions = {
  data: unknown;
  location: string;
  fileName: string;
  spaces?: number;
};

/**
 * Serializes data as pretty-printed JSON (with a trailing newline) and saves it to a file.
 *
 * - Rejects values that cannot be serialized to JSON (e.g. `undefined`, functions, symbols)
 * - Delegates path validation, directory creation, and writing to `saveTextToFile`
 * - Returns the resolved absolute path of the written file
 */
export async function saveJsonToFile({
  data,
  location,
  fileName,
  spaces = 2,
}: SaveJsonToFileOptions): Promise<string> {

  const serialized = JSON.stringify(data, null, spaces);

  if (serialized === undefined) {
    throw new Error('Data cannot be serialized to JSON.');
  }

  return saveTextToFile({
    content: `${serialized}\n`,
    location,
    fileName,
  });
  
}
