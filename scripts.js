// Download student productivity as CSV
function downloadProductivity() {
	let csv = 'Name,Productivity (%),Attendance\n';
	students.forEach(s => {
		csv += `${s.name},${s.productivity},${s.attendance.length}\n`;
	});
	const blob = new Blob([csv], { type: 'text/csv' });
	const url = URL.createObjectURL(blob);
	const a = document.createElement('a');
	a.href = url;
	a.download = 'student_productivity.csv';
	document.body.appendChild(a);
	a.click();
	document.body.removeChild(a);
	URL.revokeObjectURL(url);
}
// Show student dashboard preview in teacher dashboard
function showStudentDashboardForTeacher() {
	const previewDiv = document.getElementById('student-dashboard-preview');
	const previewContent = document.getElementById('student-dashboard-preview-content');
	let html = '<ul>';
	students.forEach(s => {
		html += `<li><strong>${s.name}</strong> | Productivity: ${s.productivity}% | Attendance: ${s.attendance.length} days</li>`;
	});
	html += '</ul>';
	previewContent.innerHTML = html;
	previewDiv.style.display = 'block';
}

function hideStudentDashboardPreview() {
	document.getElementById('student-dashboard-preview').style.display = 'none';
}
// Scan QR from uploaded image file
function scanQRFromFile() {
	const fileInput = document.getElementById('qr-file-input');
	if (fileInput.files.length === 0) {
		alert('Please select a QR image file.');
		return;
	}
	const file = fileInput.files[0];
	const reader = new FileReader();
	reader.onload = function(e) {
		const img = new Image();
		img.onload = function() {
			const canvas = document.createElement('canvas');
			canvas.width = img.width;
			canvas.height = img.height;
			const ctx = canvas.getContext('2d');
			ctx.drawImage(img, 0, 0);
			const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
			// Use html5-qrcode library to decode
			Html5Qrcode.getCameras().then(() => {
				const qr = new Html5Qrcode('qr-reader');
				qr.scanFile(file, true)
					.then(qrCodeMessage => {
						handleQRScan(qrCodeMessage);
						qr.clear();
					})
					.catch(err => {
						alert('Could not scan QR from image.');
					});
			});
		};
		img.src = e.target.result;
	};
	reader.readAsDataURL(file);
}
// Show login form for student or teacher
function showLogin(type) {
	document.getElementById('student-login').style.display = type === 'student' ? 'block' : 'none';
	document.getElementById('teacher-login').style.display = type === 'teacher' ? 'block' : 'none';
}

// Ensure login-container is visible on page load
window.onload = function() {
	document.getElementById('login-container').style.display = 'block';
	showLogin('none');
};

// Demo user data
const students = [
	{ id: 'student1', password: '12345', name: 'Upasana', productivity: 80, attendance: [] },
	{ id: 'student2', password: '12345', name: 'Rinki', productivity: 75, attendance: [] },
	{ id: 'student3', password: '12345', name: 'Nandini', productivity: 85, attendance: [] },
	{ id: 'student4', password: '12345', name: 'Aditya', productivity: 70, attendance: [] },
	{ id: 'student5', password: '12345', name: 'Shubham', productivity: 90, attendance: [] },
	{ id: 'student6', password: '12345', name: 'Anshika', productivity: 88, attendance: [] },
	{ id: 'student7', password: '12345', name: 'Abhika', productivity: 82, attendance: [] },
	{ id: 'student8', password: '12345', name: 'Yashi', productivity: 77, attendance: [] },
	{ id: 'student9', password: '12345', name: 'Shaurya', productivity: 80, attendance: [] },
	{ id: 'student10', password: '12345', name: 'Vikas', productivity: 79, attendance: [] }
];
// Demo assignments
let assignments = [
	{ title: "Math Homework", due: "2025-09-22", completed: false },
	{ title: "Science Project", due: "2025-09-25", completed: false }
];

// Assignment notifications for students
let assignmentNotifications = [];

// Teacher sends assignment (adds to all students)
function sendAssignment(title, due) {
	assignments.push({ title, due, completed: false });
	assignmentNotifications.push({ title, due, date: new Date().toLocaleString() });
	renderAssignmentList();
	showAssignmentNotification(title);
}

// Show notification in student dashboard
function showAssignmentNotification(title) {
	const notif = document.getElementById('assignment-notification');
	notif.innerHTML = `<span style='color:#1976d2;font-weight:600;'>New assignment: ${title}</span>`;
	notif.style.display = 'block';
	setTimeout(() => { notif.style.display = 'none'; }, 4000);
}

// Student marks assignment as complete
function markAssignmentComplete(idx) {
	assignments[idx].completed = true;
	renderAssignmentList();
}

// Render assignment checklist
function renderAssignmentList() {
	const list = document.getElementById('assignment-list');
	list.innerHTML = '';
	assignments.forEach((a, i) => {
		const checked = a.completed ? 'checked' : '';
		list.innerHTML += `<li style='margin-bottom:10px;'>
			<input type='checkbox' ${checked} onclick='markAssignmentComplete(${i})' ${a.completed ? 'disabled' : ''}>
			<span style='${a.completed ? 'text-decoration:line-through;color:gray;' : ''}'>${a.title} (Due: ${a.due})</span>
		</li>`;
	});
}

// On dashboard load, render assignments
document.addEventListener('DOMContentLoaded', function() {
	renderAssignmentList();
});
const teachers = [
	{ id: 'teacher1', password: '12345', name: 'Meghna Tyagi', subject: 'Maths' },
	{ id: 'teacher2', password: '12345', name: 'Rishabh Raj Chaudhary', subject: 'Laser' },
	{ id: 'teacher3', password: '12345', name: 'Divya', subject: 'DSA' },
	{ id: 'teacher4', password: '12345', name: 'Sourabh', subject: 'Python' },
	{ id: 'teacher5', password: '12345', name: 'Neeraj', subject: 'UHVPE' },
	{ id: 'teacher6', password: '12345', name: 'Shahanawaz', subject: 'COA' }
];

let currentUser = null;
let todayQR = null;
let currentUserType = null;
function logout() {
	currentUser = null;
	currentUserType = null;
	document.getElementById('student-dashboard').style.display = 'none';
	document.getElementById('teacher-dashboard').style.display = 'none';
	document.getElementById('login-container').style.display = 'block';
	showLogin('none');
}

function login(type) {
	if (type === 'student') {
		const id = document.getElementById('student-id').value;
		const pw = document.getElementById('student-password').value;
		const student = students.find(s => s.id === id && s.password === pw);
		if (student) {
			currentUser = student;
			currentUserType = 'student';
			showStudentDashboard();
			// Show only student name
			document.querySelector('#student-dashboard > div').innerHTML = `<strong>Name:</strong> ${student.name}<br><strong>Password:</strong> ${student.password}`;
		} else {
			alert('Invalid student credentials');
		}
	} else {
		const id = document.getElementById('teacher-id').value;
		const pw = document.getElementById('teacher-password').value;
		const teacher = teachers.find(t => t.id === id && t.password === pw);
		if (teacher) {
			currentUser = teacher;
			currentUserType = 'teacher';
			showTeacherDashboard();
			// Show only teacher name
			document.querySelector('#teacher-dashboard > div').innerHTML = `<strong>Name:</strong> ${teacher.name}<br><strong>Password:</strong> ${teacher.password}<br><strong>Subject:</strong> ${teacher.subject}`;
		} else {
			alert('Invalid teacher credentials');
		}
	}
}

function showStudentDashboard() {
	document.getElementById('login-container').style.display = 'none';
	document.getElementById('student-dashboard').style.display = 'block';
	document.getElementById('teacher-dashboard').style.display = 'none';
	renderProductivityStats();
	sendQRToStudent(todayQR);
	showAttendancePercentage();
	startQRTimer();
	startQRScanner();
}
// Show attendance percentage for current student
function showAttendancePercentage() {
	if (!currentUser) return;
	// For demo, assume total classes = 20
	const totalClasses = 20;
	const attended = currentUser.attendance.length;
	const percent = totalClasses > 0 ? Math.round((attended / totalClasses) * 100) : 0;
	document.getElementById('attendance-percentage').innerHTML = `<strong>${percent}%</strong> (${attended} of ${totalClasses} classes)`;
}

// QR code timer (valid for 1 minute)
function startQRTimer() {
	let timeLeft = 180; // 3 minutes
	document.getElementById('qr-timer').innerHTML = `QR valid for <strong>${timeLeft}</strong> seconds`;
	const timer = setInterval(() => {
		timeLeft--;
		document.getElementById('qr-timer').innerHTML = `QR valid for <strong>${timeLeft}</strong> seconds`;
		if (timeLeft <= 0) {
			clearInterval(timer);
			document.getElementById('qr-timer').innerHTML = '<span style="color:red">QR code expired!</span>';
			document.getElementById('qr-reader').innerHTML = '';
		}
	}, 1000);
}

// Default campus location and settings
let campusLat = 28.7495;
let campusLng = 77.7702;
let gpsRadius = 300;

// GPS location check for Nitra Technical Campus
function checkLocation() {
	if (!navigator.geolocation) {
		document.getElementById('gps-status').innerHTML = 'Geolocation not supported.';
		return;
	}
	document.getElementById('gps-status').innerHTML = 'Checking location...';
	navigator.geolocation.getCurrentPosition(function(pos) {
		// Use campusLat, campusLng, gpsRadius from teacher dashboard
		const userLat = pos.coords.latitude;
		const userLng = pos.coords.longitude;
		const dist = getDistanceFromLatLonInMeters(userLat, userLng, campusLat, campusLng);
		if (dist <= gpsRadius) {
			document.getElementById('gps-status').innerHTML = `<span style="color:green">You are within campus range (${Math.round(dist)}m).</span>`;
		} else {
			document.getElementById('gps-status').innerHTML = `<span style="color:red">You are outside campus range (${Math.round(dist)}m).</span>`;
		}
	}, function() {
		document.getElementById('gps-status').innerHTML = 'Unable to get location.';
	});
}

function getDistanceFromLatLonInMeters(lat1, lon1, lat2, lon2) {
	function toRad(x) { return x * Math.PI / 180; }
	const R = 6371000; // meters
	const dLat = toRad(lat2 - lat1);
	const dLon = toRad(lon2 - lon1);
	const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
		Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
		Math.sin(dLon/2) * Math.sin(dLon/2);
	const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
	return R * c;
}

function showTeacherDashboard() {
	document.getElementById('login-container').style.display = 'none';
	document.getElementById('student-dashboard').style.display = 'none';
	document.getElementById('teacher-dashboard').style.display = 'block';
	renderAttendanceRecords();
	renderAllProductivity();
	renderTeacherQR();
}
// Generate QR for today and show in teacher dashboard
function generateQRForToday() {
	// Use today's date as QR value
	const today = new Date().toISOString().slice(0, 10);
	todayQR = today;
	renderTeacherQR();
	// Also send QR to student dashboard if open
	sendQRToStudent(todayQR);
}

function renderTeacherQR() {
	const qrDiv = document.getElementById('teacher-qr');
	qrDiv.innerHTML = '';
	if (todayQR) {
		const qr = new QRious({
			value: todayQR,
			size: 180,
			background: '#fff8f0',
			foreground: '#1976d2'
		});
		const img = document.createElement('img');
		img.src = qr.toDataURL();
		img.alt = 'Attendance QR';
		qrDiv.appendChild(img);
		qrDiv.innerHTML += `<p>Attendance QR for ${todayQR}</p>`;
	} else {
		qrDiv.innerHTML = '<p>No QR generated yet.</p>';
	}
}

function renderProductivityStats() {
	if (!currentUser) return;
	document.getElementById('productivity-stats').innerHTML =
		`<p>Name: ${currentUser.name}</p>
		 <p>Productivity: ${currentUser.productivity}%</p>`;
}

function sendQRToStudent(qrValue) {
	const studentQRDiv = document.getElementById('teacher-qr-for-student');
	studentQRDiv.innerHTML = '';
	if (qrValue) {
		const qr = new QRious({
			value: qrValue,
			size: 180,
			background: '#fff8f0',
			foreground: '#fc575e'
		});
		const img = document.createElement('img');
		img.src = qr.toDataURL();
		img.alt = 'Scan this QR for attendance';
		studentQRDiv.appendChild(img);
		studentQRDiv.innerHTML += `<p>Scan this QR for attendance (${qrValue})</p>`;
	}
}

function handleQRScan(qrCodeMessage) {
	// For demo, assume QR code contains today's date
	if (!currentUser) return;
	if (!currentUser.attendance.includes(qrCodeMessage)) {
		currentUser.attendance.push(qrCodeMessage);
		// Increase productivity by 2% (max 100%)
		currentUser.productivity = Math.min(100, currentUser.productivity + 2);
		document.getElementById('attendance-status').innerHTML = `<p>Attendance marked for ${qrCodeMessage}</p>`;
		renderProductivityStats();
		if (currentUserType === 'student') {
			showAttendancePercentage();
		}
	} else {
		document.getElementById('attendance-status').innerHTML = `<p>Already marked for ${qrCodeMessage}</p>`;
	}
}

function renderAttendanceRecords() {
	let html = '<table style="width:100%;border-collapse:collapse;">';
	html += '<tr style="background:#e3f2fd;"><th>Name</th><th>Attendance %</th><th>Days Attended</th><th>Days Left (75%)</th></tr>';
	const totalClasses = 20;
	students.forEach(s => {
		const attended = s.attendance.length;
		const percent = totalClasses > 0 ? Math.round((attended / totalClasses) * 100) : 0;
		const needed = Math.ceil(0.75 * totalClasses);
		const left = Math.max(0, needed - attended);
		html += `<tr><td>${s.name}</td><td>${percent}%</td><td>${attended}</td><td>${left}</td></tr>`;
	});
	html += '</table>';
	document.getElementById('attendance-records').innerHTML = html;
}

function renderAllProductivity() {
	let html = '<div style="display:flex;flex-wrap:wrap;gap:24px;">';
	students.forEach(s => {
		let color = '#81c784';
		if (s.productivity < 70) color = '#e57373';
		else if (s.productivity < 85) color = '#ffd54f';
		// SVG circular progress
		const radius = 40;
		const stroke = 8;
		const normalizedRadius = radius - stroke / 2;
		const circumference = normalizedRadius * 2 * Math.PI;
		const percent = s.productivity;
		const offset = circumference - percent / 100 * circumference;
		html += `<div style='text-align:center;'>
			<svg height="90" width="90">
				<circle
					stroke="#eee"
					fill="transparent"
					stroke-width="${stroke}"
					r="${normalizedRadius}"
					cx="45"
					cy="45"
				/>
				<circle
					stroke="${color}"
					fill="transparent"
					stroke-width="${stroke}"
					stroke-dasharray="${circumference} ${circumference}"
					stroke-dashoffset="${offset}"
					r="${normalizedRadius}"
					cx="45"
					cy="45"
					style="transition:stroke-dashoffset 0.5s;"
				/>
				<text x="45" y="52" text-anchor="middle" font-size="18" fill="#333">${percent}%</text>
			</svg>
			<div style='margin-top:6px;font-weight:600;'>${s.name}</div>
		</div>`;
	});
	html += '</div>';
	document.getElementById('all-productivity').innerHTML = html;
}

function startQRScanner() {
	const qrReader = document.getElementById('qr-reader');
	qrReader.innerHTML = '';
	const html5QrCode = new Html5Qrcode("qr-reader");
	html5QrCode.start(
		{ facingMode: "environment" },
		{
			fps: 10,
			qrbox: 250
		},
		qrCodeMessage => {
			handleQRScan(qrCodeMessage);
			html5QrCode.stop();
		},
		errorMessage => {
			// ignore errors
		}
	).catch(err => {
		qrReader.innerHTML = '<p>Camera access denied or not available.</p>';
	});
}
