export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { name, email, company, message } = req.body || {};

    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const resendRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: 'NEXBIZ Website <onboarding@resend.dev>',
        to: [process.env.CONTACT_TO_EMAIL],
        reply_to: email,
        subject: `New enquiry from ${name}${company ? ' (' + company + ')' : ''}`,
        text: `Name: ${name}\nCompany: ${company || '-'}\nEmail: ${email}\n\n${message}`
      })
    });

    if (!resendRes.ok) {
      const details = await resendRes.text();
      return res.status(502).json({ error: 'Failed to send email', details });
    }

    return res.status(200).json({ success: true });
  } catch (err) {
    return res.status(500).json({ error: 'Server error' });
  }
}
