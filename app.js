// ---------- Elements ----------
var menuBtn = document.getElementById("menuBtn");
var nav = document.getElementById("nav");
var navLinks = document.querySelectorAll("nav a");
var tags = document.querySelectorAll(".tag");
var form = document.getElementById("reportForm");
var anonymous = document.getElementById("anonymous");
var anonLabel = document.getElementById("anonLabel");
var contactBox = document.getElementById("contactBox");
var formError = document.getElementById("formError");
var description = document.getElementById("description");
var charCount = document.getElementById("charCount");
var tokenBox = document.getElementById("tokenBox");
var tokenText = document.getElementById("tokenText");
var copyBtn = document.getElementById("copyBtn");
var trackBtn = document.getElementById("trackBtn");
var trackInput = document.getElementById("trackInput");
var trackResult = document.getElementById("trackResult");
var totalReports = document.getElementById("totalReports");
var faqQuestions = document.querySelectorAll(".faq-q");
var contactForm = document.getElementById("contactForm");
var contactMsg = document.getElementById("contactMsg");
var topBtn = document.getElementById("topBtn");

var selectedCategory = "";

// ---------- Mobile menu ----------
menuBtn.addEventListener("click", function () {
  nav.classList.toggle("open");
});

// close menu after clicking a link
for (var n = 0; n < navLinks.length; n++) {
  navLinks[n].addEventListener("click", function () {
    nav.classList.remove("open");
  });
}

// ---------- Back to top button ----------
window.addEventListener("scroll", function () {
  if (window.scrollY > 400) {
    topBtn.classList.remove("hidden");
  } else {
    topBtn.classList.add("hidden");
  }
});

topBtn.addEventListener("click", function () {
  window.scrollTo(0, 0);
});

// ---------- localStorage helpers ----------
function getComplaints() {
  var data = localStorage.getItem("complaints");
  if (data) {
    return JSON.parse(data);
  }
  return {};
}

function saveComplaints(complaints) {
  localStorage.setItem("complaints", JSON.stringify(complaints));
}

// ---------- Stats ----------
function updateStats() {
  var complaints = getComplaints();
  totalReports.textContent = Object.keys(complaints).length;
}
updateStats();

// ---------- Category tags ----------
for (var t = 0; t < tags.length; t++) {
  tags[t].addEventListener("click", function () {
    for (var k = 0; k < tags.length; k++) {
      tags[k].classList.remove("active");
    }
    this.classList.add("active");
    selectedCategory = this.getAttribute("data-value");
  });
}

// ---------- Character counter ----------
description.addEventListener("input", function () {
  charCount.textContent = description.value.length;
});

// ---------- Anonymous toggle ----------
anonymous.addEventListener("change", function () {
  if (anonymous.checked) {
    contactBox.classList.add("hidden");
    document.getElementById("contact").value = "";
    anonLabel.textContent = "Submitting Anonymously";
  } else {
    contactBox.classList.remove("hidden");
    anonLabel.textContent = "Not Anonymous (add contact below)";
  }
});

// ---------- Token generator ----------
function generateToken() {
  var chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  var token = "LPU-";
  for (var i = 0; i < 6; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token;
}

// ---------- Submit report ----------
form.addEventListener("submit", function (e) {
  e.preventDefault();

  var title = document.getElementById("title").value.trim();
  var location = document.getElementById("location").value;
  var desc = description.value.trim();
  var contact = document.getElementById("contact").value.trim();

  if (selectedCategory === "") {
    formError.textContent = "Please select a category.";
    return;
  }
  if (title === "" || desc === "") {
    formError.textContent = "Please fill in the subject and description.";
    return;
  }
  formError.textContent = "";

  var token = generateToken();
  var complaints = getComplaints();

  complaints[token] = {
    category: selectedCategory,
    title: title,
    location: location,
    description: desc,
    anonymous: anonymous.checked,
    contact: anonymous.checked ? "" : contact,
    time: new Date().getTime()
  };
  saveComplaints(complaints);
  updateStats();

  tokenText.textContent = token;
  tokenBox.classList.remove("hidden");
  tokenBox.scrollIntoView({ behavior: "smooth" });

  // Reset form
  form.reset();
  for (var i = 0; i < tags.length; i++) {
    tags[i].classList.remove("active");
  }
  selectedCategory = "";
  charCount.textContent = "0";
  contactBox.classList.add("hidden");
  anonLabel.textContent = "Submitting Anonymously";
});

// ---------- Copy token ----------
copyBtn.addEventListener("click", function () {
  navigator.clipboard.writeText(tokenText.textContent);
  copyBtn.textContent = "Copied!";
  setTimeout(function () {
    copyBtn.textContent = "Copy Token";
  }, 1500);
});

// ---------- Status (demo: changes with time) ----------
// 0 = Received, 1 = Under Review, 2 = Action Taken
function getStatusLevel(time) {
  var minutes = (new Date().getTime() - time) / 60000;
  if (minutes < 1) {
    return 0;
  } else if (minutes < 3) {
    return 1;
  }
  return 2;
}

// ---------- Track complaint ----------
trackBtn.addEventListener("click", function () {
  var token = trackInput.value.trim().toUpperCase();
  var complaints = getComplaints();

  trackResult.innerHTML = "";

  var box = document.createElement("div");
  box.className = "result";

  if (token === "") {
    box.className = "result notfound";
    box.textContent = "Please enter a token.";
    trackResult.appendChild(box);
    return;
  }

  var c = complaints[token];

  if (!c) {
    box.className = "result notfound";
    box.textContent = "No complaint found for this token.";
    trackResult.appendChild(box);
    return;
  }

  var lines = [
    ["Token", token],
    ["Category", c.category],
    ["Subject", c.title],
    ["Location", c.location || "Not given"],
    ["Submitted", new Date(c.time).toLocaleString()],
    ["Reported as", c.anonymous ? "Anonymous" : "With contact details"]
  ];

  for (var i = 0; i < lines.length; i++) {
    var p = document.createElement("p");
    var b = document.createElement("b");
    b.textContent = lines[i][0] + ": ";
    p.appendChild(b);
    p.appendChild(document.createTextNode(lines[i][1]));
    box.appendChild(p);
  }

  var level = getStatusLevel(c.time);
  var names = ["Received", "Under Review", "Action Taken"];
  var steps = document.createElement("div");
  steps.className = "steps";

  for (var s = 0; s < names.length; s++) {
    var step = document.createElement("div");
    step.className = "step";
    if (s <= level) {
      step.classList.add("done");
    }
    step.textContent = (s + 1) + ". " + names[s];
    steps.appendChild(step);
  }

  box.appendChild(steps);
  trackResult.appendChild(box);
});

// ---------- FAQ accordion ----------
for (var f = 0; f < faqQuestions.length; f++) {
  faqQuestions[f].addEventListener("click", function () {
    var answer = this.nextElementSibling;
    answer.classList.toggle("open");
  });
}

// ---------- Contact form ----------
contactForm.addEventListener("submit", function (e) {
  e.preventDefault();
  var msg = document.getElementById("cmsg").value.trim();

  if (msg === "") {
    contactMsg.className = "error";
    contactMsg.textContent = "Please write a message first.";
    return;
  }

  contactMsg.className = "success";
  contactMsg.textContent = "Thank you! Your message has been sent.";
  contactForm.reset();
});