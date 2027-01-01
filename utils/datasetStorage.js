const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

// Repository root resolved from this file, so storage locations are independent
// of the current working directory of the Node.js process.
const PROJECT_ROOT = path.resolve(__dirname, '..');

// Single source of truth for where uploaded dataset files are persisted.
// Deployments can point DATASET_UPLOAD_DIR to shared/volume storage.
const UPLOAD_DIR = process.env.DATASET_UPLOAD_DIR
  ? path.resolve(process.env.DATASET_UPLOAD_DIR)
  : path.join(PROJECT_ROOT, 'uploads');

function getDatasetUploadDir() {
  return UPLOAD_DIR;
}

function ensureDatasetUploadDir() {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  return UPLOAD_DIR;
}

function buildStoredFileName(originalFileName) {
  const safeName = path
    .basename(originalFileName || 'dataset.csv')
    .replace(/[^a-zA-Z0-9_\-\.]/g, '_');
  const uniqueSuffix = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
  return `${uniqueSuffix}-${safeName}`;
}

/**
 * Persists an uploaded dataset buffer on disk and returns the absolute path
 * that must be stored on the dataset document (filePath).
 */
function saveDatasetFile(buffer, originalFileName) {
  if (!buffer || buffer.length === 0) {
    throw new Error('Cannot persist an empty dataset file');
  }

  const uploadDir = ensureDatasetUploadDir();
  const storedFileName = buildStoredFileName(originalFileName);
  const absolutePath = path.join(uploadDir, storedFileName);
  fs.writeFileSync(absolutePath, buffer);
  return absolutePath;
}

/**
 * All plausible on-disk locations for a dataset's original file, most specific
 * first. Used to resolve both newly stored (absolute filePath) documents and
 * legacy documents that only carry a fileName.
 */
function getDatasetFileCandidates(dataset) {
  const candidates = [];
  const add = (candidate) => {
    if (!candidate) return;
    const resolved = path.resolve(candidate);
    if (!candidates.includes(resolved)) candidates.push(resolved);
  };

  if (dataset && dataset.filePath) {
    const storedPath = path.isAbsolute(dataset.filePath)
      ? dataset.filePath
      : path.resolve(PROJECT_ROOT, dataset.filePath);
    add(storedPath);
    // Same file after the upload directory has been relocated/mounted elsewhere
    add(path.join(UPLOAD_DIR, path.basename(storedPath)));
    if (!path.isAbsolute(dataset.filePath)) {
      add(path.resolve(UPLOAD_DIR, dataset.filePath));
    }
  }

  if (dataset && dataset.fileName) {
    add(path.join(UPLOAD_DIR, path.basename(dataset.fileName)));
    add(path.resolve(PROJECT_ROOT, dataset.fileName));
  }

  return candidates;
}

/**
 * Resolves a dataset document's original file to an existing absolute path.
 * Returns null when no stored copy of the original file can be found on disk.
 */
function resolveDatasetFilePath(dataset) {
  for (const candidate of getDatasetFileCandidates(dataset)) {
    try {
      if (fs.statSync(candidate).isFile()) return candidate;
    } catch (err) {
      // Candidate is missing - keep searching the remaining locations.
    }
  }
  return null;
}

module.exports = {
  PROJECT_ROOT,
  getDatasetUploadDir,
  ensureDatasetUploadDir,
  saveDatasetFile,
  getDatasetFileCandidates,
  resolveDatasetFilePath,
};
