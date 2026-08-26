import cloudinary from "./cloudinary.js";

// Upload a buffer to Cloudinary using upload_stream.
export const uploadToCloudinary = (buffer, fileName, contentType) => {
  return new Promise((resolve, reject) => {
    try {
      const stream = cloudinary.uploader.upload_stream(
        {
          public_id: fileName.replace(/\.[^.]+$/, ""),
          resource_type: "auto",
          overwrite: true,
        },
        (error, result) => {
          if (error) return reject(error);
          resolve({ public_id: result.public_id, secure_url: result.secure_url, resource_type: result.resource_type });
        }
      );

      // Write buffer to the stream
      stream.end(buffer);
    } catch (err) {
      reject(err);
    }
  });
};
