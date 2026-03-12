import AWS from 'aws-sdk';
import logger from '../config/logger.js';

export class StorageService {
  constructor() {
    this.s3 = new AWS.S3({
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      region: process.env.AWS_REGION || 'us-east-1',
    });
    this.bucket = process.env.AWS_S3_BUCKET;
  }

  async uploadFile(file, folder = 'uploads') {
    try {
      const key = `${folder}/${Date.now()}-${file.originalname}`;
      
      const params = {
        Bucket: this.bucket,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
        ACL: 'private',
      };

      const result = await this.s3.upload(params).promise();
      
      logger.info('File uploaded', { key, size: file.size });
      
      return {
        url: result.Location,
        key: result.Key,
        bucket: result.Bucket,
      };
    } catch (error) {
      logger.error('File upload error', { error: error.message });
      throw error;
    }
  }

  async deleteFile(key) {
    try {
      await this.s3.deleteObject({
        Bucket: this.bucket,
        Key: key,
      }).promise();

      logger.info('File deleted', { key });
      
      return { success: true };
    } catch (error) {
      logger.error('File delete error', { error: error.message });
      throw error;
    }
  }

  async getSignedUrl(key, expiresIn = 3600) {
    try {
      const url = await this.s3.getSignedUrlPromise('getObject', {
        Bucket: this.bucket,
        Key: key,
        Expires: expiresIn,
      });

      return url;
    } catch (error) {
      logger.error('Get signed URL error', { error: error.message });
      throw error;
    }
  }

  async uploadAudio(audioBuffer, callId) {
    try {
      const key = `recordings/${callId}/${Date.now()}.mp3`;
      
      const params = {
        Bucket: this.bucket,
        Key: key,
        Body: audioBuffer,
        ContentType: 'audio/mpeg',
        ACL: 'private',
      };

      const result = await this.s3.upload(params).promise();
      
      logger.info('Audio uploaded', { key, callId });
      
      return result.Location;
    } catch (error) {
      logger.error('Audio upload error', { error: error.message });
      throw error;
    }
  }
}

export default new StorageService();
