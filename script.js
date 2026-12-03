// Show one page and hide the other one
function showPage(pageId) {
  document.getElementById("welcomePage").hidden = true;
  document.getElementById("mainPage").hidden = true;
  document.getElementById(pageId).hidden = false;
  window.scrollTo(0, 0);
}

// ----- Booking -----
// Load saved bookings, or start with an empty list
var bookings = JSON.parse(localStorage.getItem("bookings")) || [];

// Do not allow past dates
var now = new Date();
now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
document.getElementById("date").min = now.toISOString().slice(0, 10);

// Runs when the form is submitted
document.getElementById("form").onsubmit = function (event) {
  event.preventDefault(); // stop the page from reloading

  var booking = {
    name: document.getElementById("name").value.trim(),
    studentId: document.getElementById("studentId").value.trim(),
    item: document.getElementById("item").value,
    date: document.getElementById("date").value,
    time: document.getElementById("time").value
  };

  if (booking.name === "" || booking.studentId === "") {
    showMessage("Please enter your name and student ID.", "red");
    return;
  }

  // Check if the same item is already booked
  for (var i = 0; i < bookings.length; i++) {
    if (bookings[i].item === booking.item && bookings[i].date === booking.date && bookings[i].time === booking.time) {
      showMessage("Sorry, " + booking.item + " is already booked for this time.", "red");
      return;
    }
  }

  bookings.push(booking);
  saveAndShow();
  showMessage("Booking confirmed!", "green");
  this.reset();
  showAvailability();
};

// Show a message below the form
function showMessage(text, color) {
  var message = document.getElementById("message");
  message.textContent = text;
  message.style.color = color;
}

// Save bookings, then update the table and cards
function saveAndShow() {
  localStorage.setItem("bookings", JSON.stringify(bookings));

  var list = document.getElementById("list");
  list.innerHTML = "";
  var seatCount = 0;

  for (var i = 0; i < bookings.length; i++) {
    var b = bookings[i];
    var row = list.insertRow();
    row.insertCell().textContent = b.name;
    row.insertCell().textContent = b.studentId;
    row.insertCell().textContent = b.item;
    row.insertCell().textContent = b.date;
    row.insertCell().textContent = b.time;
    row.insertCell().innerHTML = '<button onclick="cancelBooking(' + i + ')">Cancel</button>';

    if (b.item.startsWith("Seat")) {
      seatCount++;
    }
  }

  if (bookings.length === 0) {
    list.innerHTML = '<tr><td colspan="6">No bookings yet.</td></tr>';
  }

  document.getElementById("total").textContent = bookings.length;
  document.getElementById("seats").textContent = seatCount;
  document.getElementById("resources").textContent = bookings.length - seatCount;

  showAvailability();
  searchBookings();
  countToday();
}

// Count the bookings made for today's date
function countToday() {
  var todayDate = document.getElementById("date").min;
  var count = 0;

  for (var i = 0; i < bookings.length; i++) {
    if (bookings[i].date === todayDate) {
      count++;
    }
  }

  document.getElementById("today").textContent = count;
}

// Delete every booking after asking the user
function clearAll() {
  if (confirm("Delete all bookings?")) {
    bookings = [];
    saveAndShow();
    showMessage("All bookings deleted.", "green");
  }
}



// Show which items are free for the chosen date and time
function showAvailability() {
  var date = document.getElementById("date").value;
  var time = document.getElementById("time").value;
  var options = document.getElementById("item").options;
  var area = document.getElementById("availability");
  area.innerHTML = "";

  if (date === "") {
    area.textContent = "No date selected.";
    return;
  }

  for (var i = 0; i < options.length; i++) {
    var item = options[i].value;
    var booked = bookings.some(function (b) {
      return b.item === item && b.date === date && b.time === time;
    });
    var tag = document.createElement("span");
    tag.className = booked ? "tag booked" : "tag free";
    tag.textContent = item + (booked ? " - Booked" : " - Free");
    area.appendChild(tag);
  }
}

// Hide the rows that do not match the search text
function searchBookings() {
  var text = document.getElementById("search").value.toLowerCase();
  var rows = document.getElementById("list").rows;

  for (var i = 0; i < rows.length; i++) {
    var match = rows[i].textContent.toLowerCase().includes(text);
    rows[i].style.display = match ? "" : "none";
  }
}

function goHome() {
  showPage("welcomePage");
}

document.getElementById("date").onchange = showAvailability;
document.getElementById("time").onchange = showAvailability;
document.getElementById("search").oninput = searchBookings;

// Remove a booking
function cancelBooking(index) {
  if (confirm("Cancel this booking?")) {
    bookings.splice(index, 1);
    saveAndShow();
    showMessage("Booking cancelled.", "green");
  }
}

saveAndShow();

// Show only the books of the chosen category
function filterBooks() {
  var category = document.getElementById("category").value;
  var books = document.getElementsByClassName("book");

  for (var i = 0; i < books.length; i++) {
    if (category === "All" || books[i].getAttribute("data-category") === category) {
      books[i].style.display = "";
    } else {
      books[i].style.display = "none";
    }
  }
}

// Put the chosen book in the booking form and go to the form
function chooseBook(book) {
  document.getElementById("item").value = book;
  document.getElementById("booking").scrollIntoView();
  showMessage(book + " selected. Fill the form and confirm.", "green");
}
