import { Inquiry, INQUIRY_TYPES } from '../models/Inquiry.js';

const TYPE_MAP = {
  'Send a message': 'Send a message',
  'Book a free consultation': 'Book a free consultation',
};

export const inquiryAPI = async (req, res) => {
  try {
    const {
      fullName,
      workEmail,
      phone,
      company,
      subject,
      message,
      inquiryType: rawType,
    } = req.body;

    const inquiryType = rawType ? TYPE_MAP[rawType] : 'Book a free consultation';
    if (!inquiryType || !INQUIRY_TYPES.includes(inquiryType)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid inquiry type. Allowed: "Send a message" or "Book a free consultation"',
      });
    }

    const inquiry = await Inquiry.create({
      fullName,
      workEmail,
      phone: phone?.trim() || null,
      company: company?.trim() || null,
      subject,
      message,
      inquiryType,
      meta: {
        ipAddress: req.ip || null,
        userAgent: req.get('user-agent') || null,
        sourcePage: req.get('referer') || null,
      },
    });

    return res.status(201).json({
      success: true,
      message:
        inquiry.inquiryType === 'Book a free consultation'
          ? 'Consultation inquiry submitted successfully'
          : 'Message sent successfully',
      data: {
        id: inquiry._id,
        inquiryType: inquiry.inquiryType,
        status: inquiry.status,
        createdAt: inquiry.createdAt,
      },
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const details = Object.fromEntries(
        Object.entries(error.errors).map(([field, err]) => [field, err.message])
      );
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details,
      });
    }

    console.error('inquiryAPI error:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
};