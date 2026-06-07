require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Comprehensive assessment data engine mock representing the database collections
const mockNotifications = [
    {
        id: "notif_01",
        category: "placement",
        priority: "high",
        title: "Google Associate Program 2026",
        body: "Applications are now live for CSE/ECE streams. Submission deadline: June 20, 2026.",
        isRead: false,
        createdAt: "2026-06-07T10:30:00Z",
        package: "service"
    },
    {
        id: "notif_02",
        category: "result",
        priority: "critical",
        title: "Semester 4 Re-evaluation Results out",
        body: "Your modified grade sheet for the May 2026 exam block is available in the dashboard.",
        isRead: false,
        createdAt: "2026-06-07T11:45:00Z",
        package: "db"
    },
    {
        id: "notif_03",
        category: "event",
        priority: "medium",
        title: "Campus Hackathon Team Rosters",
        body: "Registration slots close tonight. Complete team locks inside the event sub-portal.",
        isRead: true,
        createdAt: "2026-06-06T14:00:00Z",
        package: "controller"
    },
    {
        id: "notif_04",
        category: "placement",
        priority: "info",
        title: "Resume Building Seminar",
        body: "Optional training session tomorrow at 3 PM inside the main placement auditorium.",
        isRead: false,
        createdAt: "2026-06-05T09:00:00Z",
        package: "service"
    }
];

// --- ENDPOINT: Standard Feed with Pagination and Filtering ---
app.get('/api/v1/notifications', (req, res) => {
    let { page = 1, limit = 2, category } = req.query;
    page = parseInt(page);
    limit = parseInt(limit);

    let filtered = [...mockNotifications];

    if (category) {
        filtered = filtered.filter(n => n.category === category);
    }

    // Sort by timestamp descending
    filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const totalItems = filtered.length;
    const totalPages = Math.ceil(totalItems / limit);
    const startIndex = (page - 1) * limit;
    const paginatedData = filtered.slice(startIndex, startIndex + limit);

    res.json({
        status: "success",
        pagination: { currentPage: page, totalPages, totalItems, hasMore: page < totalPages },
        data: paginatedData
    });
});

// --- ENDPOINT: Priority Inbox Execution Logic ---
// Rules: Splitting items cleanly into 'Primary' and 'Other' arrays based on operational urgency criteria
app.get('/api/v1/notifications/priority-inbox', (req, res) => {
    const primaryPriorities = ['critical', 'high'];
    
    const primaryInbox = mockNotifications.filter(n => primaryPriorities.includes(n.priority));
    const otherInbox = mockNotifications.filter(n => !primaryPriorities.includes(n.priority));

    // Sort both arrays by creation time descending
    const sortByDate = (a, b) => new Date(b.createdAt) - new Date(a.createdAt);
    primaryInbox.sort(sortByDate);
    otherInbox.sort(sortByDate);

    res.json({
        status: "success",
        data: {
            primary: primaryInbox,
            other: otherInbox
        }
    });
});

app.listen(PORT, () => {
    console.log(`[BACKEND RUNNING] Verification server active on interface port: ${PORT}`);
});