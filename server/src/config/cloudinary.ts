import { v2 as cloudinary } from 'cloudinary'
import { requireCloudinaryConfig } from './env'

let configured = false

export function getCloudinaryClient() {
  if (!configured) {
    cloudinary.config({
      ...requireCloudinaryConfig(),
      secure: true,
    })
    configured = true
  }
  return cloudinary
}
