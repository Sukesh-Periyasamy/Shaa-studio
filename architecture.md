# Studio Photo Selection System Architecture

## 1. System Overview
The application follows a decoupled client-server architecture.
- **Frontend:** Single Page Application (SPA) built with React, TypeScript, and Tailwind CSS.
- **Backend:** RESTful API built with Node.js and Express.
- **Database:** MongoDB for metadata storage.
- **Storage:** AWS S3 (or compatible object storage) for raw and processed images.
- **Processing:** Asynchronous worker queue (BullMQ + Redis) for image compression and watermarking using `sharp`.

## 2. Database Schema (MongoDB)

### AdminUser Collection
```json
{
    "_id": "ObjectId",
    "email": "String",
    "passwordHash": "String",
    "createdAt": "Date"
}
```

### StudioProfile Collection
```json
{
    "_id": "ObjectId",
    "studioName": "String",
    "ownerName": "String",
    "logoUrl": "String",
    "coverUrl": "String",
    "contact": {
        "email": "String",
        "mobile": "String",
        "website": "String"
    },
    "socials": {
        "instagram": "String",
        "facebook": "String",
        "youtube": "String"
    }
}
```

### Customers Collection
```json
{
  "_id": "ObjectId",
  "name": "String",
  "mobile": "String",
  "email": "String (Optional)",
  "createdAt": "Date"
}
```

### Events Collection
```json
{
  "_id": "ObjectId",
  "customerId": "ObjectId (Ref: Customers)",
  "name": "String",
  "accessCode": "String (Unique, Index)",
  "status": "String (Enum: 'PENDING', 'OPEN', 'SELECTION_COMPLETED', 'COMPLETED')",
  "settings": {
    "quality": "String (Enum: 'BASIC', 'STANDARD', 'HIGH')",
    "watermark": "Boolean",
    "notes": "String"
  },
  "createdAt": "Date"
}
```

### Photos Collection
```json
{
  "_id": "ObjectId",
  "eventId": "ObjectId (Ref: Events)",
  "originalUrl": "String (S3 Key)",
  "previewUrl": "String (S3 Key - Compressed/Watermarked)",
  "thumbnailUrl": "String (S3 Key)",
  "filename": "String",
  "metadata": {
    "width": "Number",
    "height": "Number",
    "size": "Number"
  },
  "selectionStatus": {
    "isSelected": "Boolean",
    "isFavorite": "Boolean",
    "isRejected": "Boolean",
    "comment": "String"
  }
}
```

### ActivityLogs Collection
```json
{
    "_id": "ObjectId",
    "action": "String",
    "description": "String",
    "type": "String (info/success/warning)",
    "timestamp": "Date"
}
```

## 3. Backend API Specification

### Authentication
- `POST /api/admin/login`: Validate credentials, return JWT.

### Dashboard
- `GET /api/admin/stats`: Return aggregated counts.
- `GET /api/admin/activity`: Return recent logs.

### Customers
- `GET /api/customers`: List all customers.
- `POST /api/customers`: Create new customer.
- `PUT /api/customers/:id`: Update customer.
- `DELETE /api/customers/:id`: Delete customer.

### Events
- `GET /api/events`: List studio events.
- `POST /api/events`: Create new event.
- `POST /api/events/:id/upload`: Upload photo batch (Multipart/form-data).
- `GET /api/events/:id/selection`: Get list of selected photos.
- `POST /api/events/:id/generate-zip`: Trigger ZIP creation job.
- `GET /api/events/:id/download-zip`: Get presigned URL for ZIP.

### Profile & Settings
- `GET /api/admin/profile`: Get studio details.
- `PUT /api/admin/profile`: Update details.
- `GET /api/admin/settings`: Get global config.
- `PUT /api/admin/settings`: Update global config.

### Client Portal
- `GET /api/client/login/:code`: Validate access code.
- `GET /api/client/gallery/:code`: Get photos for client view.
- `POST /api/client/gallery/:code/submit`: Finalize selection.
- `POST /api/client/gallery/:code/interaction`: Toggle selection/favorite/reject.

## 4. Image Processing Logic
1. **Upload:** File received -> Stream to temporary storage.
2. **Queue:** Job added to `image-processing-queue`.
3. **Worker:**
   - Generate Thumbnail (300px width).
   - Generate Preview (1200px width).
   - Apply Watermark (Composite transparent PNG/Text over Preview using `sharp` library).
   - Upload Original, Preview, Thumbnail to S3.
   - Delete temp files.
   - Update DB with URLs.

## 5. Security & Scalability
- **Authentication:** JWT stored in HTTPOnly cookies for Admin. Short-lived tokens.
- **Access Control:** Clients authenticate via unique 6-char access codes (mapped to specific Event ID).
- **Scalability:** 
    - Stateless backend API (Node.js Cluster).
    - Database indexing on `accessCode`, `customerId`, `eventId`.
    - Async image processing to prevent blocking the main thread during bulk uploads.
    - CDN (CloudFront) for serving images.
