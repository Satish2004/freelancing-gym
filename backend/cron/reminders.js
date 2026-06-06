const cron = require('node-cron');
const axios = require('axios');
const Membership = require('../models/Membership');
const User = require('../models/User');

// Run every day at 9:00 AM
cron.schedule('0 9 * * *', async () => {
  console.log('Running membership reminder cron job...');
  try {
    const today = new Date();
    
    // Find active memberships
    const memberships = await Membership.find({ status: 'active' }).populate('userId', 'name email');
    
    for (const membership of memberships) {
      if (!membership.endDate || !membership.userId) continue;

      const endDate = new Date(membership.endDate);
      const timeDiff = endDate.getTime() - today.getTime();
      const daysRemaining = Math.ceil(timeDiff / (1000 * 3600 * 24));

      // Trigger email if 1, 3, or 7 days remaining
      if ([1, 3, 7].includes(daysRemaining)) {
        const user = membership.userId;
        console.log(`Sending reminder to ${user.email} - ${daysRemaining} days remaining.`);
        
        // Call EmailJS REST API
        const emailData = {
          service_id: process.env.EMAILJS_SERVICE_ID || 'service_placeholder',
          template_id: process.env.EMAILJS_TEMPLATE_ID || 'template_placeholder',
          user_id: process.env.EMAILJS_PUBLIC_KEY || 'public_key_placeholder',
          template_params: {
            to_name: user.name,
            to_email: user.email,
            end_date: endDate.toDateString(),
            days_remaining: daysRemaining,
            message: `Your membership expires on ${endDate.toDateString()}. If you want to continue your journey, please renew your plan!`
          }
        };

        try {
          await axios.post('https://api.emailjs.com/api/v1.0/email/send', emailData, {
            headers: {
              'Content-Type': 'application/json'
            }
          });
          console.log(`Email sent successfully to ${user.email}`);
        } catch (emailErr) {
          console.error(`Failed to send email to ${user.email}`, emailErr.response ? emailErr.response.data : emailErr.message);
        }
      }
    }
  } catch (error) {
    console.error('Error running cron job:', error);
  }
});
