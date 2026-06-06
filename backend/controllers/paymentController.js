const Stripe = require('stripe');
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);
const Membership = require('../models/Membership');
const User = require('../models/User');
const { GoogleGenAI } = require('@google/genai');

const ai = new GoogleGenAI({ apiKey: process.env.OPENAI_API_KEY }); // Assuming we map OPENAI_API_KEY to Gemini or we use OpenAI

exports.checkout = async (req, res) => {
  try {
    const { planName, price } = req.body;
    const userId = req.user.id;

    // Create Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: `${planName} Gym Membership`,
            },
            unit_amount: price * 100, // Stripe expects amount in cents
          },
          quantity: 1,
        },
      ],
      mode: 'payment', // using payment for one-time or subscription
      success_url: `http://localhost:3000/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `http://localhost:3000/cancel`,
      client_reference_id: userId,
      metadata: {
        userId: userId,
        planName: planName,
        price: price
      }
    });

    res.status(200).json({ success: true, url: session.url });
  } catch (error) {
    console.error('Checkout error:', error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

exports.webhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature verification failed.', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the checkout.session.completed event
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;

    try {
      const userId = session.metadata.userId;
      const planName = session.metadata.planName;
      const price = session.metadata.price;

      // Crucial AI Step: Calculate Dates
      let startDate = new Date();
      let endDate = new Date();
      endDate.setDate(startDate.getDate() + 30); // Default to 30 days
      
      try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Current date is ${startDate.toISOString()}. Generate a welcome message and confirm the exact start and end dates for a 30-day membership. Return JSON like {"startDate": "...", "endDate": "...", "welcomeMessage": "..."}`,
        });
        const aiData = JSON.parse(response.text().replace(/```json/g, '').replace(/```/g, ''));
        if (aiData.startDate && aiData.endDate) {
          startDate = new Date(aiData.startDate);
          endDate = new Date(aiData.endDate);
        }
      } catch(aiErr) {
        console.error('AI date calculation error, using default dates', aiErr);
      }

      // Update Membership Document
      let membership = await Membership.findOne({ userId });
      
      if (membership) {
        membership.planName = planName;
        membership.price = price;
        membership.status = 'active';
        membership.startDate = startDate;
        membership.endDate = endDate;
        membership.stripeCustomerId = session.customer;
        membership.stripeSubscriptionId = session.subscription || session.id;
        await membership.save();
      } else {
        await Membership.create({
          userId,
          planName,
          price,
          status: 'active',
          startDate,
          endDate,
          stripeCustomerId: session.customer,
          stripeSubscriptionId: session.subscription || session.id
        });
      }

      console.log(`Payment successful for user ${userId}. Membership active from ${startDate} to ${endDate}`);
    } catch (err) {
      console.error('Error processing checkout completed event:', err);
    }
  }

  res.json({ received: true });
};
