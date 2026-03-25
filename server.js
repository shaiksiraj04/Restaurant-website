const express  = require('express');
const cors      = require('cors');
const bodyParser= require('body-parser');
const nodemailer= require('nodemailer');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// ─── IN-MEMORY STORES ───────────────────────────────────────────────────────
// All data lives here while the server is running (no MongoDB needed).
const db = {
  reservations : [],
  craveRequests: [],
  orders       : [],
};

function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6).toUpperCase();
}

// ─── EMAIL ───────────────────────────────────────────────────────────────────
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'jarismohammed7@gmail.com';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

async function sendMail({ to, subject, html }) {
  const notConfigured =
    !process.env.EMAIL_USER ||
    !process.env.EMAIL_PASSWORD ||
    process.env.EMAIL_USER === 'your_gmail@gmail.com' ||
    process.env.EMAIL_PASSWORD === 'REPLACE_WITH_APP_PASSWORD' ||
    process.env.EMAIL_PASSWORD === 'your_16_char_app_password';

  if (notConfigured) {
    console.log(`[EMAIL SKIPPED - App Password not set] To: ${to} | ${subject}`);
    console.log('→ Open backend/.env and set EMAIL_PASSWORD to your Gmail App Password');
    return;
  }
  try {
    await transporter.sendMail({
      from: `"Mayura Gardenia" <${process.env.EMAIL_USER}>`,
      to, subject, html,
    });
    console.log(`✉️  Email sent → ${to}`);
  } catch (e) {
    console.error('❌ Email error:', e.message);
    if (e.message.includes('Invalid login') || e.message.includes('Username and Password')) {
      console.error('→ Gmail rejected the password. Use an App Password, not your regular Gmail password.');
      console.error('→ Get it at: https://myaccount.google.com/apppasswords');
    }
  }
}

// ─── SHARED EMAIL TEMPLATES ──────────────────────────────────────────────────
function wrap(content) {
  return `
  <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;
              background:#1A1A1A;color:#fff;padding:30px;border-radius:12px">
    ${content}
    <p style="text-align:center;margin-top:28px;color:#555;font-size:12px">
      Mayura Gardenia · Opp. Nehru Park, Co-operative Colony, Kadapa, AP 516001
    </p>
  </div>`;
}

function table(rows) {
  return `<table style="width:100%;border-collapse:collapse">
    ${rows.map(([k,v]) => `
      <tr>
        <td style="padding:8px 12px;color:#aaa;white-space:nowrap">${k}</td>
        <td style="padding:8px 12px;color:#fff">${v}</td>
      </tr>`).join('')}
  </table>`;
}

function hr() {
  return `<hr style="border:none;border-top:1px solid rgba(212,168,83,.3);margin:20px 0">`;
}

function heading(icon, text) {
  return `<h2 style="color:#D4A853;font-size:22px;text-align:center;margin:0 0 6px">
            ${icon} ${text}
          </h2>`;
}

function itemsTable(items) {
  const rows = items.map(i => `
    <tr>
      <td style="padding:8px;color:#fff">${i.emoji||''} ${i.name}</td>
      <td style="padding:8px;text-align:center;color:#aaa">×${i.quantity}</td>
      <td style="padding:8px;text-align:right;color:#D4A853">
        ₹${(i.price * i.quantity).toLocaleString('en-IN')}
      </td>
    </tr>`).join('');

  return `<table style="width:100%;border-collapse:collapse">
    <thead>
      <tr>
        <th style="padding:8px;text-align:left;color:#D4A853;font-size:13px">Item</th>
        <th style="padding:8px;text-align:center;color:#D4A853;font-size:13px">Qty</th>
        <th style="padding:8px;text-align:right;color:#D4A853;font-size:13px">Total</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>`;
}

// ─── VALIDATION ──────────────────────────────────────────────────────────────
const validEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
const validPhone = p => p && p.replace(/\D/g,'').length >= 10;

// ─── RESERVATIONS ────────────────────────────────────────────────────────────
app.post('/api/reservations', async (req, res) => {
  const { name, email, phone, date, guests, specialRequests } = req.body;

  if (!name?.trim())            return res.status(400).json({ success:false, message:'Name is required' });
  if (!validEmail(email))       return res.status(400).json({ success:false, message:'Valid email is required' });
  if (!validPhone(phone))       return res.status(400).json({ success:false, message:'Valid phone number is required (min 10 digits)' });
  if (!date)                    return res.status(400).json({ success:false, message:'Date is required' });
  if (new Date(date) < new Date()) return res.status(400).json({ success:false, message:'Date cannot be in the past' });
  if (!guests)                  return res.status(400).json({ success:false, message:'Number of guests is required' });

  const reservation = {
    id: newId(), name:name.trim(), email:email.trim(), phone:phone.trim(),
    date, guests, specialRequests: specialRequests||'',
    status: 'pending', createdAt: new Date().toISOString(),
  };
  db.reservations.unshift(reservation);

  await sendMail({
    to: ADMIN_EMAIL,
    subject: `📅 New Reservation — ${name}`,
    html: wrap(`
      ${heading('📅','New Table Reservation')}
      ${hr()}
      ${table([
        ['Name',    `<strong>${name}</strong>`],
        ['Email',   `<span style="color:#D4A853">${email}</span>`],
        ['Phone',   phone],
        ['Date',    new Date(date).toLocaleDateString('en-IN',{weekday:'long',year:'numeric',month:'long',day:'numeric'})],
        ['Guests',  guests],
        ['Notes',   specialRequests||'—'],
      ])}
    `),
  });

  res.status(201).json({ success:true, message:"Table reserved! We'll confirm your booking shortly. ✅", id: reservation.id });
});

app.get('/api/reservations', (_req, res) => {
  res.json({ success:true, count: db.reservations.length, data: db.reservations });
});

app.get('/api/reservations/:id', (req, res) => {
  const r = db.reservations.find(x => x.id === req.params.id);
  if (!r) return res.status(404).json({ success:false, message:'Not found' });
  res.json({ success:true, data:r });
});

app.put('/api/reservations/:id', (req, res) => {
  const r = db.reservations.find(x => x.id === req.params.id);
  if (!r) return res.status(404).json({ success:false, message:'Not found' });
  const allowed = ['pending','confirmed','cancelled'];
  if (!allowed.includes(req.body.status)) return res.status(400).json({ success:false, message:'Invalid status' });
  r.status = req.body.status;
  res.json({ success:true, message:'Updated', data:r });
});

app.delete('/api/reservations/:id', (req, res) => {
  const idx = db.reservations.findIndex(x => x.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success:false, message:'Not found' });
  db.reservations.splice(idx, 1);
  res.json({ success:true, message:'Deleted' });
});

// ─── CRAVE REQUESTS ──────────────────────────────────────────────────────────
app.post('/api/crave-requests', async (req, res) => {
  const { customerName, phone, occasion, craveMessage } = req.body;

  if (!customerName?.trim()) return res.status(400).json({ success:false, message:'Customer name is required' });
  if (!validPhone(phone))    return res.status(400).json({ success:false, message:'Valid phone number is required' });
  if (!occasion?.trim())     return res.status(400).json({ success:false, message:'Occasion is required' });
  if (!craveMessage?.trim()) return res.status(400).json({ success:false, message:'Crave message is required' });
  if (craveMessage.length > 500) return res.status(400).json({ success:false, message:'Message cannot exceed 500 characters' });

  const crave = {
    id: newId(), customerName:customerName.trim(), phone:phone.trim(),
    occasion:occasion.trim(), craveMessage:craveMessage.trim(),
    status:'pending', chefNotes:'', createdAt: new Date().toISOString(),
  };
  db.craveRequests.unshift(crave);

  await sendMail({
    to: ADMIN_EMAIL,
    subject: `🍽️ New Crave Request — ${customerName} (${occasion})`,
    html: wrap(`
      ${heading('🍽️','New Crave Request')}
      ${hr()}
      ${table([
        ['Customer', `<strong>${customerName}</strong>`],
        ['Phone',    `<span style="color:#D4A853">${phone}</span>`],
        ['Occasion', occasion],
        ['Craving',  craveMessage],
      ])}
    `),
  });

  res.status(201).json({ success:true, message:"Crave request sent! Our chefs will contact you soon. 🍽️", id: crave.id });
});

app.get('/api/crave-requests', (_req, res) => {
  res.json({ success:true, count: db.craveRequests.length, data: db.craveRequests });
});

app.get('/api/crave-requests/:id', (req, res) => {
  const r = db.craveRequests.find(x => x.id === req.params.id);
  if (!r) return res.status(404).json({ success:false, message:'Not found' });
  res.json({ success:true, data:r });
});

app.put('/api/crave-requests/:id', (req, res) => {
  const r = db.craveRequests.find(x => x.id === req.params.id);
  if (!r) return res.status(404).json({ success:false, message:'Not found' });
  const allowed = ['pending','approved','completed','cancelled'];
  if (!allowed.includes(req.body.status)) return res.status(400).json({ success:false, message:'Invalid status' });
  r.status     = req.body.status;
  r.chefNotes  = req.body.chefNotes || r.chefNotes;
  res.json({ success:true, message:'Updated', data:r });
});

app.delete('/api/crave-requests/:id', (req, res) => {
  const idx = db.craveRequests.findIndex(x => x.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success:false, message:'Not found' });
  db.craveRequests.splice(idx, 1);
  res.json({ success:true, message:'Deleted' });
});

// ─── ORDERS ──────────────────────────────────────────────────────────────────
app.post('/api/orders', async (req, res) => {
  const { customerName, customerEmail, customerPhone, items, subtotal, tax, total, paymentMethod, notes } = req.body;

  if (!customerName?.trim())      return res.status(400).json({ success:false, message:'Name is required' });
  if (!validEmail(customerEmail)) return res.status(400).json({ success:false, message:'Valid email is required' });
  if (!validPhone(customerPhone)) return res.status(400).json({ success:false, message:'Valid phone number is required' });
  if (!items || items.length === 0) return res.status(400).json({ success:false, message:'Cart is empty' });
  if (!paymentMethod)             return res.status(400).json({ success:false, message:'Payment method is required' });

  const orderNum = 'MG' + Date.now().toString().slice(-6);
  const order = {
    id: newId(), orderNumber: orderNum,
    customerName:  customerName.trim(),
    customerEmail: customerEmail.trim(),
    customerPhone: customerPhone.trim(),
    items, subtotal, tax, total,
    paymentMethod, notes: notes||'',
    paymentStatus: 'pending',
    status: 'placed',
    createdAt: new Date().toISOString(),
  };
  db.orders.unshift(order);

  console.log(`\n🛒 NEW ORDER #${orderNum} — ${customerName} — ₹${total}`);

  // ── Email to admin ────────────────────────────────────────────────────────
  await sendMail({
    to: ADMIN_EMAIL,
    subject: `🛒 New Order #${orderNum} — ${customerName} — ₹${total.toLocaleString('en-IN')}`,
    html: wrap(`
      ${heading('🛒', 'New Order Received!')}
      <p style="color:#aaa;text-align:center;margin:4px 0 16px">
        Order ID: <strong style="color:#D4A853">#${orderNum}</strong>
      </p>
      ${hr()}
      <h3 style="color:#D4A853;margin:0 0 10px">Customer Details</h3>
      ${table([
        ['Name',    `<strong>${customerName}</strong>`],
        ['Email',   `<span style="color:#D4A853">${customerEmail}</span>`],
        ['Phone',   customerPhone],
        ['Payment', `<strong>${paymentMethod.toUpperCase()}</strong>`],
        ['Notes',   notes||'—'],
      ])}
      ${hr()}
      <h3 style="color:#D4A853;margin:0 0 10px">Order Items</h3>
      ${itemsTable(items)}
      ${hr()}
      <table style="width:100%;border-collapse:collapse">
        <tr><td style="padding:6px 12px;color:#aaa;text-align:right">Subtotal</td>
            <td style="padding:6px 12px;color:#fff;text-align:right;width:100px">₹${subtotal.toLocaleString('en-IN')}</td></tr>
        <tr><td style="padding:6px 12px;color:#aaa;text-align:right">Tax (5%)</td>
            <td style="padding:6px 12px;color:#fff;text-align:right">₹${tax.toLocaleString('en-IN')}</td></tr>
        <tr><td style="padding:6px 12px;color:#D4A853;font-weight:bold;font-size:18px;text-align:right">Total</td>
            <td style="padding:6px 12px;color:#D4A853;font-weight:bold;font-size:18px;text-align:right">₹${total.toLocaleString('en-IN')}</td></tr>
      </table>
    `),
  });

  // ── Confirmation email to customer ────────────────────────────────────────
  await sendMail({
    to: customerEmail,
    subject: `✅ Order Confirmed — Mayura Gardenia #${orderNum}`,
    html: wrap(`
      ${heading('✅', 'Order Confirmed!')}
      <p style="color:#aaa;text-align:center;margin:4px 0 16px">
        Hi <strong style="color:#fff">${customerName}</strong>, your order is placed!<br>
        Order ID: <strong style="color:#D4A853">#${orderNum}</strong>
      </p>
      ${hr()}
      ${itemsTable(items)}
      ${hr()}
      <p style="color:#D4A853;font-size:20px;font-weight:bold;text-align:right">
        Total: ₹${total.toLocaleString('en-IN')}
      </p>
      <p style="color:#aaa;text-align:center;margin-top:20px">
        We will prepare your order shortly. Thank you for choosing Mayura Gardenia! 🍽️
      </p>
    `),
  });

  res.status(201).json({
    success: true,
    message: 'Order placed successfully!',
    orderId: order.id,
    orderNumber: orderNum,
  });
});

app.get('/api/orders', (_req, res) => {
  res.json({ success:true, count: db.orders.length, data: db.orders });
});

app.get('/api/orders/:id', (req, res) => {
  const r = db.orders.find(x => x.id === req.params.id);
  if (!r) return res.status(404).json({ success:false, message:'Not found' });
  res.json({ success:true, data:r });
});

app.put('/api/orders/:id', (req, res) => {
  const r = db.orders.find(x => x.id === req.params.id);
  if (!r) return res.status(404).json({ success:false, message:'Not found' });
  const validStatus  = ['placed','preparing','ready','delivered','cancelled'];
  const validPayment = ['pending','paid','failed'];
  if (req.body.status        && !validStatus.includes(req.body.status))
    return res.status(400).json({ success:false, message:'Invalid status' });
  if (req.body.paymentStatus && !validPayment.includes(req.body.paymentStatus))
    return res.status(400).json({ success:false, message:'Invalid payment status' });
  if (req.body.status)        r.status        = req.body.status;
  if (req.body.paymentStatus) r.paymentStatus = req.body.paymentStatus;
  res.json({ success:true, message:'Order updated', data:r });
});

app.delete('/api/orders/:id', (req, res) => {
  const idx = db.orders.findIndex(x => x.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success:false, message:'Not found' });
  db.orders.splice(idx, 1);
  res.json({ success:true, message:'Deleted' });
});

// ─── CONTACT EMAIL ───────────────────────────────────────────────────────────
app.post('/api/contact', async (req, res) => {
  const { name, email, phone, message } = req.body;

  if (!name?.trim())      return res.status(400).json({ success:false, message:'Name is required' });
  if (!validEmail(email)) return res.status(400).json({ success:false, message:'Valid email is required' });
  if (!message?.trim())   return res.status(400).json({ success:false, message:'Message is required' });

  await sendMail({
    to: ADMIN_EMAIL,
    subject: `📬 Contact Message — ${name}`,
    html: wrap(`
      ${heading('📬','New Contact Message')}
      ${hr()}
      ${table([
        ['From',  `<strong>${name}</strong>`],
        ['Email', `<a href="mailto:${email}" style="color:#D4A853">${email}</a>`],
        ['Phone', phone||'—'],
      ])}
      ${hr()}
      <h3 style="color:#D4A853;margin:0 0 10px">Message</h3>
      <div style="background:#2a2a2a;padding:16px;border-radius:8px;border-left:4px solid #D4A853">
        <p style="color:#fff;line-height:1.7;margin:0">${message.replace(/\n/g,'<br>')}</p>
      </div>
    `),
  });

  // Auto-reply to sender
  await sendMail({
    to: email,
    subject: `🙏 Thank you for contacting Mayura Gardenia`,
    html: wrap(`
      ${heading('🙏',`Thank You, ${name}!`)}
      <p style="color:#aaa;text-align:center;margin:10px 0 20px">
        We received your message and will get back to you shortly.
      </p>
      ${hr()}
      <div style="background:#2a2a2a;padding:16px;border-radius:8px;border-left:4px solid #D4A853">
        <p style="color:#aaa;font-size:12px;margin:0 0 8px">Your message:</p>
        <p style="color:#fff;margin:0">${message.replace(/\n/g,'<br>')}</p>
      </div>
      ${hr()}
      <p style="color:#aaa;text-align:center">
        📞 <a href="tel:+919393080555" style="color:#D4A853">+91 93930 80555</a>
      </p>
    `),
  });

  res.json({ success:true, message:"Message sent! We'll get back to you soon. 📬" });
});

// ─── HEALTH ──────────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    message: 'Server running (in-memory storage)',
    counts: {
      orders:       db.orders.length,
      reservations: db.reservations.length,
      craveRequests:db.craveRequests.length,
    },
  });
});

app.use((_req, res) => res.status(404).json({ success:false, message:'Route not found' }));
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ success:false, message:'Internal server error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀  Server → http://localhost:${PORT}`);
  console.log(`📧  Admin emails → ${ADMIN_EMAIL}`);
  console.log(`💾  Storage: in-memory (no MongoDB needed)\n`);
  console.log(`   POST /api/orders          POST /api/reservations`);
  console.log(`   POST /api/crave-requests  POST /api/contact`);
  console.log(`   GET  /api/orders          GET  /api/reservations\n`);
});

module.exports = app;
