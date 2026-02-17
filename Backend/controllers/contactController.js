import ContactMessage from '../models/contactModel.js';
import User from '../models/userModel.js';
import { sendEmail } from '../utils/emailService.js';

// Add a new contact message
export const addContactMessage = async (req, res) => {
    try {
        const { name, email, message, recipient } = req.body;

        // Ensure all required fields are provided
        if (!name || !email || !message) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        const normalizedSender = (email || '').toLowerCase().trim();
        const normalizedRecipient = (recipient || '').toLowerCase().trim();

        // Super Admin bypass
        if (normalizedSender === 'admin@gmail.com') {
            const newContactMessage = new ContactMessage({
                name,
                email: normalizedSender,
                message,
                recipient: recipient || 'admin'
            });
            await newContactMessage.save();
            return res.status(201).json({
                message: 'Message submitted successfully',
                contactMessage: newContactMessage
            });
        }

        const isSuperAdminRecipient = normalizedRecipient === 'admin@gmail.com';
        const sender = await User.findOne({ email: normalizedSender });
        const senderRole = sender ? sender.role : 'user';

        // Check messaging restrictions:
        // Regular users (and guests) CANNOT message the Super Admin
        if (isSuperAdminRecipient && senderRole !== 'admin') {
            return res.status(403).json({
                message: 'Access Denied. Only Admins can message the Super Admin.'
            });
        }

        const newContactMessage = new ContactMessage({
            name,
            email,
            message,
            recipient: recipient || 'admin' // Default to general admin support
        });

        await newContactMessage.save();
        res.status(201).json({
            message: 'Message submitted successfully',
            contactMessage: newContactMessage
        });
    } catch (error) {
        console.error('Error submitting message:', error);
        res.status(500).json({ message: 'Error submitting message', error: error.message });
    }
};

// Get all contact messages (enriched with sender roles)
export const getAllContactMessages = async (req, res) => {
    try {
        const { email } = req.query; // Get the current admin's email for filtering
        const adminEmail = email ? email.toLowerCase() : '';

        const contactMessages = await ContactMessage.aggregate([
            {
                $match: {
                    deletedBy: { $ne: adminEmail } // Exclude messages deleted by this admin
                }
            },
            {
                $lookup: {
                    from: 'users',
                    let: { contactEmail: { $toLower: "$email" } },
                    pipeline: [
                        { $match: { $expr: { $eq: [{ $toLower: "$email" }, "$$contactEmail"] } } }
                    ],
                    as: 'senderInfo'
                }
            },
            {
                $project: {
                    name: 1,
                    email: 1,
                    message: 1,
                    recipient: 1, // Include recipient field
                    createdAt: 1,
                    reply: 1,
                    repliedAt: 1,
                    status: 1,
                    repliedBy: 1,
                    seenBy: 1,
                    senderRole: { $arrayElemAt: ["$senderInfo.role", 0] }
                }
            },
            { $sort: { createdAt: -1 } }
        ]);

        // Post-process for hardcoded Super Admin and defaults
        const enrichedMessages = contactMessages.map(msg => {
            const emailLower = msg.email.toLowerCase();
            let role = msg.senderRole;

            if (emailLower === 'admin@gmail.com') {
                role = 'admin';
            } else if (!role) {
                role = 'user'; // Default to user for non-admin senders
            }

            return { ...msg, senderRole: role };
        });

        // Filter Messages strictly based on Recipient vs Sender relationship
        const adminEmailLower = adminEmail.toLowerCase();
        let finalMessages = enrichedMessages.filter(msg => {
            const recipientLower = (msg.recipient || '').toLowerCase();
            const senderEmailLower = msg.email.toLowerCase();
            const isSentToMe = recipientLower === adminEmailLower;
            const isSentByMe = senderEmailLower === adminEmailLower;

            if (adminEmailLower === 'admin@gmail.com') {
                // **Super Admin**: Only sees internal Admin-to-Admin messages
                // Must be the recipient or the sender, and the OTHER party must be an admin
                return (isSentToMe || isSentByMe) && msg.senderRole === 'admin';
            } else {
                // **Regular Admin**: Only sees messages intended for them or sent by them
                return isSentToMe || isSentByMe;
            }
        });

        res.status(200).json(finalMessages);
    } catch (error) {
        console.error('Error fetching messages:', error);
        res.status(500).json({ message: 'Error fetching messages', error: error.message });
    }
};

// Reply to a contact message
export const replyToMessage = async (req, res) => {
    try {
        const { id } = req.params;
        const { replyMessage, repliedBy } = req.body;

        if (!replyMessage) {
            return res.status(400).json({ message: 'Reply message is required' });
        }

        const contact = await ContactMessage.findById(id);

        if (!contact) {
            return res.status(404).json({ message: 'Message not found' });
        }

        // Send email (optional)
        let emailSent = false;
        try {
            const emailResult = await sendEmail(
                contact.email,
                'Reply to your inquiry - Quiz App',
                `Hello ${contact.name},\n\nThank you for contacting us. Regarding your message: "${contact.message}"\n\nOur response:\n${replyMessage}\n\nBest regards,\nAdmin Team`
            );
            emailSent = emailResult.success;
        } catch (emailError) {
            console.warn('⚠️ Email service error:', emailError.message);
        }

        contact.reply = replyMessage;
        contact.repliedAt = new Date();
        contact.status = 'replied';
        contact.repliedBy = repliedBy || 'Admin';
        await contact.save();

        res.status(200).json({
            message: emailSent ? 'Reply sent and email notification delivered' : 'Reply saved successfully (Email notification failed)',
            contact,
            emailSent
        });
    } catch (error) {
        console.error('Error replying to message:', error);
        res.status(500).json({ message: 'Error replying to message', error: error.message });
    }
};

// Soft delete a contact message (hide for the current admin)
export const deleteContactMessage = async (req, res) => {
    try {
        const { id } = req.params;
        const { email } = req.query; // Get admin email from query params

        if (!email) {
            return res.status(400).json({ message: 'Admin email is required for deletion' });
        }

        const updatedMessage = await ContactMessage.findByIdAndUpdate(
            id,
            { $addToSet: { deletedBy: email.toLowerCase() } }, // Add email to deletedBy array
            { new: true }
        );

        if (!updatedMessage) return res.status(404).json({ message: 'Message not found' });
        res.status(200).json({ message: 'Message deleted successfully for you' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting message', error: error.message });
    }
};

// Soft delete all contact messages (hide for the current admin)
export const deleteAllContactMessages = async (req, res) => {
    try {
        const { email } = req.query; // Get admin email from query params

        if (!email) {
            return res.status(400).json({ message: 'Admin email is required for deletion' });
        }

        await ContactMessage.updateMany(
            {}, // Match all documents
            { $addToSet: { deletedBy: email.toLowerCase() } } // Add email to deletedBy array
        );

        res.status(200).json({ message: 'All messages deleted successfully for you' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting all messages', error: error.message });
    }
};

// Get messages for a specific user by email
export const getUserMessages = async (req, res) => {
    try {
        const { email } = req.params;
        if (!email) return res.status(400).json({ message: 'Email is required' });
        const messages = await ContactMessage.find({ email: email.toLowerCase() }).sort({ createdAt: -1 });
        res.status(200).json(messages);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching messages', error: error.message });
    }
};

// Get count of pending messages (Filtered by requester)
export const getPendingMessageCount = async (req, res) => {
    try {
        const { email } = req.query;
        const isSuperAdmin = email === 'admin@gmail.com';

        if (isSuperAdmin) {
            // Super Admin ONLY counts pending messages where THEY are the recipient AND sender is an admin
            // This requiring checking both 'recipient' and 'role'
            const pendingAdminMessages = await ContactMessage.aggregate([
                {
                    $match: {
                        status: 'pending',
                        recipient: 'admin@gmail.com'
                    }
                },
                {
                    $lookup: {
                        from: 'users',
                        let: { contactEmail: { $toLower: "$email" } },
                        pipeline: [
                            { $match: { $expr: { $eq: [{ $toLower: "$email" }, "$$contactEmail"] } } }
                        ],
                        as: 'senderInfo'
                    }
                },
                {
                    $project: {
                        senderRole: { $arrayElemAt: ["$senderInfo.role", 0] }
                    }
                },
                {
                    $match: {
                        senderRole: 'admin'
                    }
                },
                { $count: "count" }
            ]);

            const count = pendingAdminMessages.length > 0 ? pendingAdminMessages[0].count : 0;
            return res.status(200).json({ count });
        }

        // For Regular Admins:
        // Only count pending messages where I am the recipient
        const count = await ContactMessage.countDocuments({
            status: 'pending',
            recipient: email.toLowerCase()
        });
        res.status(200).json({ count });
    } catch (error) {
        console.error('Error fetching message count:', error);
        res.status(500).json({ message: 'Error fetching message count', error: error.message });
    }
};

// Mark a message as seen
export const markMessageAsSeen = async (req, res) => {
    try {
        const { id } = req.params;
        const { seenBy } = req.body;
        const contact = await ContactMessage.findById(id);

        if (!contact) return res.status(404).json({ message: 'Message not found' });

        if (contact.status === 'pending') {
            contact.status = 'seen';
            contact.seenBy = seenBy || 'Admin';
            await contact.save();
        }

        res.status(200).json({ message: 'Message marked as seen', contact });
    } catch (error) {
        res.status(500).json({ message: 'Error updating status', error: error.message });
    }
};
