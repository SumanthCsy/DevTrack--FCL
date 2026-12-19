import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import Application from '../models/Application.js';
import Document from '../models/Document.js';
import { getConfiguredCloudinary } from '../config/cloudinary.js';

// Cloudinary document storage and delivery handlers.
// Cloudinary stream upload for a validated file.
function uploadToCloudinary(cloudinary, file, folder, resourceType) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: resourceType,
        use_filename: true,
        unique_filename: true,
      },
      (error, result) => {
        if (error) reject(error);
        else if (!result) reject(new Error('Cloudinary returned no upload result.'));
        else resolve(result);
      },
    );
    stream.end(file.buffer);
  });
}

// Safe filename encoding for content-disposition headers.
function encodeFilename(name) {
  return encodeURIComponent(name).replace(
    /[!'()*]/g,
    (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`,
  );
}

// User-owned document list with linked application details.
export async function listDocuments(req, res) {
  const documents = await Document.find({ userId: req.user.id })
    .sort({ createdAt: -1 })
    .populate('applicationId', 'company jobTitle');
  res.json({ documents });
}

// Cloudinary file upload and document metadata creation.
export async function uploadDocument(req, res) {
  if (!req.file) return res.status(400).json({ message: 'Choose a document to upload.' });

  const cloudinary = getConfiguredCloudinary(
    'Document storage is unavailable until Cloudinary is configured on the server.',
  );
  let applicationId;
  if (req.body.applicationId) {
    const application = await Application.findOne({
      _id: req.body.applicationId,
      userId: req.user.id,
    }).select('_id');
    if (!application)
      return res.status(400).json({ message: 'Choose one of your saved applications.' });
    applicationId = application._id;
  }

  const resourceType =
    req.file.mimetype.startsWith('image/') || req.file.mimetype === 'application/pdf'
      ? 'image'
      : 'raw';
  const uploaded = await uploadToCloudinary(
    cloudinary,
    req.file,
    `devtrack/documents/${req.user.id}`,
    resourceType,
  );

  try {
    const document = await Document.create({
      userId: req.user.id,
      applicationId,
      name: req.file.originalname,
      url: uploaded.secure_url,
      publicId: uploaded.public_id,
      resourceType: uploaded.resource_type,
      mimeType: req.file.mimetype,
      size: req.file.size,
    });
    res.status(201).json({ document });
  } catch (error) {
    try {
      await cloudinary.uploader.destroy(uploaded.public_id, {
        resource_type: uploaded.resource_type,
      });
    } catch (cleanupError) {
      console.error('Unable to remove an unrecorded document from Cloudinary:', cleanupError);
    }
    throw error;
  }
}

// User-owned document preview and download delivery.
export async function deliverDocument(req, res) {
  const document = await Document.findOne({ _id: req.params.id, userId: req.user.id });
  if (!document) return res.status(404).json({ message: 'Document not found.' });
  const isDownload = req.query.download === '1';
  if (!isDownload && document.mimeType !== 'application/pdf') {
    return res.status(415).json({ message: 'Only PDF documents can be previewed.' });
  }

  const cloudinaryUrl = new URL(document.url);
  if (cloudinaryUrl.protocol !== 'https:' || cloudinaryUrl.hostname !== 'res.cloudinary.com') {
    const error = new Error('This document cannot be delivered from Cloudinary.');
    error.statusCode = 502;
    throw error;
  }

  let upstream;
  try {
    upstream = await fetch(cloudinaryUrl, { signal: AbortSignal.timeout(20000) });
  } catch {
    const error = new Error('Could not retrieve this document from Cloudinary.');
    error.statusCode = 502;
    throw error;
  }
  if (!upstream.ok || !upstream.body) {
    const message =
      upstream.status === 401 || upstream.status === 403
        ? 'Cloudinary denied PDF delivery. In Cloudinary Console, open Settings > Security and enable "Allow delivery of PDF and ZIP files".'
        : upstream.status === 404
          ? 'This file was not found on Cloudinary. Upload the document again.'
          : `Cloudinary could not deliver this file (HTTP ${upstream.status}).`;
    const error = new Error(message);
    error.statusCode = 502;
    throw error;
  }

  const disposition = isDownload ? 'attachment' : 'inline';
  res.set({
    'Content-Type': document.mimeType,
    'Content-Disposition': `${disposition}; filename*=UTF-8''${encodeFilename(document.name)}`,
    'Cache-Control': 'private, no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  await pipeline(Readable.fromWeb(upstream.body), res);
}

// Cloudinary asset removal and MongoDB document deletion.
export async function deleteDocument(req, res) {
  const document = await Document.findOne({ _id: req.params.id, userId: req.user.id });
  if (!document) return res.status(404).json({ message: 'Document not found.' });

  const cloudinary = getConfiguredCloudinary(
    'Document storage is unavailable until Cloudinary is configured on the server.',
  );
  await cloudinary.uploader.destroy(document.publicId, { resource_type: document.resourceType });
  await document.deleteOne();
  res.json({ message: 'Document deleted.' });
}
