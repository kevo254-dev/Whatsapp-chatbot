require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const mongoose = require('mongoose');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/liruisystems';

mongoose.connect(MONGODB_URI)
    .then(() => console.log('✅ Connected to MongoDB'))
    .catch(err => console.error('❌ MongoDB Connection Error:', err));

// Schemas
const InquirySchema = new mongoose.Schema({
    name: String,
    contact: String,
    details: String,
    type: String, // 'general', 'quote', 'design'
    timestamp: { type: Date, default: Date.now }
});

const ChatLogSchema = new mongoose.Schema({
    userMessage: String,
    botResponse: String,
    timestamp: { type: Date, default: Date.now }
});

const Inquiry = mongoose.model('Inquiry', InquirySchema);
const ChatLog = mongoose.model('ChatLog', ChatLogSchema);

// Chat Logic
const getBotResponse = (message) => {
    const lower = message.toLowerCase();

    if (lower.match(/\b(hi|hello|hey|greetings)\b/)) {
        return "Hello! Welcome to Li Rui Systems. How can I assist you with your construction or design project today?";
    }
    if (lower.match(/(design|drawing|plan|architect|sketch)/)) {
        return "Our design team specializes in modern, sustainable architectural designs. We produce complete sets of plans for county approval. Would you like to see our portfolio or discuss a specific project?";
    }
    if (lower.match(/(build|construct|foundation|site|contractor)/)) {
        return "We are a full-service construction company based in Nairobi. From foundation to finish, we ensure quality and timeliness. Do you have a site ready?";
    }
    if (lower.match(/(cost|price|quote|money|shilling|budget)/)) {
        return "Project costs vary based on size, location, and finishes. We can provide a detailed BOQ (Bill of Quantities) after reviewing your plans. precise-quote to start the process.";
    }
    if (lower.match(/(location|where|address|office|visit)/)) {
        return "We are located in Westlands, Nairobi. You are welcome to visit our offices Monday through Friday, 8:00 AM to 5:00 PM.";
    }
    if (lower.match(/(phone|call|email|contact number)/)) {
        return "You can reach us directly at +254 7XX XXX XXX or email us at info@liruisystems.co.ke.";
    }
    return "That's an interesting query. To assist you better, could you provide more details about your project? You can also ask about our 'designs', 'construction' services, or 'location'.";
};

// Routes
app.get('/', (req, res) => {
    res.send('Li Rui Systems Bot API is running');
});

app.post('/api/chat', async (req, res) => {
    try {
        const { message } = req.body;
        if (!message) return res.status(400).json({ error: 'Message is required' });

        const response = getBotResponse(message);

        // Save chat log asynchronously (fire and forget)
        const chatLog = new ChatLog({ userMessage: message, botResponse: response });
        await chatLog.save();

        res.json({ response, timestamp: new Date() });
    } catch (error) {
        console.error('Chat Error:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

app.post('/api/inquiry', async (req, res) => {
    try {
        const { name, contact, details, type } = req.body;
        const newInquiry = new Inquiry({ name, contact, details, type });
        await newInquiry.save();

        console.log('New Inquiry Saved:', newInquiry);
        res.json({ success: true, message: "Inquiry received successfully. We will contact you soon." });
    } catch (error) {
        console.error('Inquiry Error:', error);
        res.status(500).json({ error: 'Failed to save inquiry' });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
