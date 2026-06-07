# Stage 1

## 1. System Actions & Capabilities
The Notification System manages targeted communications to students regarding placements, campus events, and academic results. The architecture supports bidirectional patterns: synchronous request-response for administration/management operations, and asynchronous push streams for real-time delivery to active clients.

* **Administration Actions:** Trigger, schedule, and categorize automated or manual alerts.
* **Student Actions:** Retrieve notification history, mark items as read, update preferences, and establish a live event-stream connection.

---

## 2. Global Request Headers
All REST endpoints require the following unified header metadata for context, tracing, and token validation:

| Header Name | Type | Description | Example |
| :--- | :--- | :--- | :--- |
| `Authorization` | String | Bearer JSON Web Token (JWT) encapsulating client context | `Bearer eyJhbGciOi...` |
| `Content-Type` | String | Expected body MIME encoding standard | `application/json` |
| `X-Correlation-ID` | String | Unique UUID injected per request for distributed tracing across microservices | `c1a2b3c4-d5e6-46c1-b66a-60d999` |
| `X-Client-Version` | String | Tracking parameter identifying the frontend platform origin version | `v2.4.0-web` |

---

## 3. REST API Specifications

### A. Trigger / Broadcast a Notification
* **Endpoint:** `POST /api/v1/notifications/broadcast`
* **Description:** Invoked by backend lifecycle engines (Placement, Events, or Results microservices) to dispatch notifications to targeted user lists.

**Request Payload (Placement Notification Example):**
```json
{
  "category": "placement",
  "priority": "high",
  "sender": {
    "serviceName": "placement-service",
    "adminId": "adm_user_8821"
  },
  "content": {
    "title": "New Job Posting: Senior Software Engineer",
    "body": "Google has opened applications for the 2026 Associate Program. Deadline: June 20, 2026.",
    "actionUrl": "[https://placement.university.edu/jobs/9921](https://placement.university.edu/jobs/9921)"
  },
  "targetCriteria": {
    "departments": ["CSE", "ECE", "IT"],
    "minCgpa": 7.5,
    "batchYear": 2027,
    "eligibleStatus": "unplaced"
  },
  "metadata": {
    "companyId": "comp_goog_01",
    "packageOffer": "32 LPA",
    "location": "Bangalore, India"
  }
}


{
  "category": "event",
  "priority": "medium",
  "sender": {
    "serviceName": "campus-events-service",
    "adminId": "adm_user_3104"
  },
  "content": {
    "title": "Annual Tech Fest Hackathon Registration Open",
    "body": "Registration closes tonight. Submit your team rosters immediately to secure your slots.",
    "actionUrl": "[https://events.university.edu/hack2026](https://events.university.edu/hack2026)"
  },
  "targetCriteria": {
    "departments": ["ALL"],
    "minCgpa": 0.0,
    "batchYear": 2026,
    "eligibleStatus": "all"
  },
  "metadata": {
    "eventId": "evt_hack_2026",
    "venue": "Main Auditorium Complex",
    "startDate": "2026-06-15T09:00:00Z"
  }
}

{
  "category": "result",
  "priority": "critical",
  "sender": {
    "serviceName": "examination-service",
    "adminId": "adm_user_0041"
  },
  "content": {
    "title": "Semester 4 Re-evaluation Results Published",
    "body": "Your updated grade card for the May 2026 examinations is now verified and available in the portal.",
    "actionUrl": "[https://results.university.edu/verify](https://results.university.edu/verify)"
  },
  "targetCriteria": {
    "departments": ["CSE"],
    "minCgpa": 0.0,
    "batchYear": 2028,
    "eligibleStatus": "all"
  },
  "metadata": {
    "semester": "Semester 4",
    "examinationBatch": "May-2026",
    "isRevaluation": true
  }
}

{
  "status": "success",
  "code": 202,
  "data": {
    "trackingId": "notif_tx_883011a",
    "jobStatus": "queued",
    "estimatedProcessingTimeMs": 140,
    "message": "Notification payload accepted into processing pipeline.",
    "timestamp": "2026-06-07T12:04:00Z"
  }
}

{
  "status": "success",
  "code": 200,
  "pagination": {
    "currentPage": 1,
    "totalPages": 1,
    "totalItems": 3,
    "hasMore": false
  },
  "data": [
    {
      "notificationId": "notif_uuid_0012a3",
      "category": "result",
      "priority": "critical",
      "title": "Semester 4 Re-evaluation Results Published",
      "body": "Your updated grade card for the May 2026 examinations is now verified and available in the portal.",
      "isRead": false,
      "createdAt": "2026-06-07T11:50:22Z",
      "actionUrl": "[https://results.university.edu/verify](https://results.university.edu/verify)",
      "metadata": {
        "semester": "Semester 4"
      }
    },
    {
      "notificationId": "notif_uuid_9981b5",
      "category": "placement",
      "priority": "high",
      "title": "New Job Posting: Senior Software Engineer",
      "body": "Google has opened applications for the 2026 Associate Program. Deadline: June 20, 2026.",
      "isRead": true,
      "createdAt": "2026-06-07T10:00:00Z",
      "actionUrl": "[https://placement.university.edu/jobs/9921](https://placement.university.edu/jobs/9921)",
      "metadata": {
        "companyName": "Google"
      }
    },
    {
      "notificationId": "notif_uuid_5541c2",
      "category": "event",
      "priority": "medium",
      "title": "Annual Tech Fest Hackathon Registration Open",
      "body": "Registration closes tonight. Submit your team rosters immediately to secure your slots.",
      "isRead": true,
      "createdAt": "2026-06-06T14:00:00Z",
      "actionUrl": "[https://events.university.edu/hack2026](https://events.university.edu/hack2026)",
      "metadata": {
        "venue": "Main Auditorium Complex"
      }
    }
  ]
}

{
  "notificationIds": [
    "notif_uuid_0012a3",
    "notif_uuid_9981b5"
  ],
  "isRead": true
}

{
  "status": "success",
  "code": 200,
  "data": {
    "updatedCount": 2,
    "synchronized": true,
    "message": "Notification states synchronized successfully.",
    "updatedTimestamps": "2026-06-07T12:06:00Z"
  }
}


# Stage 2 – Database Design

## 1. Database Paradigm Choice
The architecture implements a hybrid database model utilizing **PostgreSQL** as the core relational transaction engine and **Redis** as a memory-cached look-aside layer. 

* **Why PostgreSQL?** Notification states, target configurations, and student audit histories require strict ACID compliance, safe relational joins (e.g., tying users to specific department criteria), and robust indexing engines.
* **Why Redis?** Real-time delivery streams, live connection states, and active pagination tokens require sub-millisecond latencies that disk-bound engines cannot handle.

---

## 2. Schema Blueprint (PostgreSQL)

### A. Notifications Table (`notifications`)
Stores the master payload content dispatched by administrative services.

```sql
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category VARCHAR(20) NOT NULL CHECK (category IN ('placement', 'event', 'result')),
    priority VARCHAR(10) NOT NULL CHECK (priority IN ('debug', 'info', 'warn', 'error', 'fatal')),
    title VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    action_url VARCHAR(512),
    target_criteria JSONB NOT NULL, -- Flexible matching parameters
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE student_notifications (
    id BIGSERIAL PRIMARY KEY,
    student_id UUID NOT NULL,
    notification_id UUID NOT NULL REFERENCES notifications(id) ON DELETE CASCADE,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    read_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexing strategies for instant UI delivery
CREATE INDEX idx_student_unread ON student_notifications (student_id) WHERE is_read = FALSE;
CREATE INDEX idx_student_created_at ON student_notifications (student_id, created_at DESC);


## stage 3 - Query optimization

SELECT * FROM student_notifications 
WHERE student_id = 'usr_102' AND is_read = false 
ORDER BY created_at DESC LIMIT 20;

CREATE INDEX idx_optimized_student_feed 
ON student_notifications (student_id, created_at DESC) 
WHERE is_read = FALSE;

