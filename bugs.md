git diff-पिछले commit पे वापस लौटने के लिए, अगर bug ज्यादा हो जाए और चीजें फिर समझ ना आएं, और कोई feature update कर रहा हूँ और उसमें फिर bug आ जाए, तो वापस पिछले original file पे जाने के लिए `git diff` कर दो। 

<!-- Movie.find({ title: { $regex: query, $options: "i" } }
i" का मतलब है ignore case -->
.navbar {
  min-height: 5rem; /* Changed from 'height' so it can grow when the mobile menu opens */
  background-color: #ffffff;
}

/* Gives the expanded mobile dropdown a solid background so it never bleeds into page text */
@media (max-width: 767px) {
  .navbar-collapse {
    background-color: inherit; /* Matches your navbar color in both light and dark mode */
    padding: 1rem 0;
  }
}
The payment amount comes from the browser. createOrder uses req.body.amount, and the frontend sends a fixed 1000. Anyone can change it and pay ₹1. verifyPayment also saves amount: 1000 no matter what. The server should compute the price from the listing.
Payments can be replayed. There's no unique index on razorpay_payment_id, so one valid payment can create many bookings. listingId isn't validated either.
A booking has no dates. The Booking model has no check-in or check-out, so there's nothing to protect from double-booking yet. Anyone can also book the same listing again and again.
Authorization has gaps. PUT /listings/:id and the edit page check only isLoggedIn, so any logged-in user can edit any listing. Review routes have no login check at all, and the review author is never set.
Session settings are wrong.
crypto.secret is the literal string "process.env.SECRET".
maxAge is 70 days, not 7.
The store's error handler uses an undefined err.