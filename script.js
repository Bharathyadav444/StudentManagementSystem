// 1. Get HTML elements
const form = document.getElementById("studentForm");
const rollNoInput = document.getElementById("rollNo");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const ageInput = document.getElementById("age");
const courseInput = document.getElementById("course");

const studentTable = document.getElementById("studentTable");
const searchInput = document.getElementById("search");
const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");
const formTitle = document.getElementById("formTitle");
const message = document.getElementById("message");

// 2. Load students from localStorage
let students = [];

try {
    const savedStudents = JSON.parse(
        localStorage.getItem("students") || "[]"
    );

    students = Array.isArray(savedStudents)
        ? savedStudents
        : [];
} catch (error) {
    console.error("Unable to load students:", error);
}

// -1 means we are adding a new student
let editIndex = -1;


// 3. CREATE // Creates a reusable function called saveStudents
// Whenever we add, update, or delete a student, we call this function.

function saveStudents() {
    try {
        localStorage.setItem(
            "students",
            JSON.stringify(students)
        );

        return true;
    } catch (error) {
        console.error("Unable to save students:", error);
        showMessage("Unable to save records.", "red");
        return false;
    }
}


// 4. Display messages
function showMessage(text, color) {
    message.textContent = text;
    message.style.color = color;
}


// 5. Display students (READ)
// 
function displayStudents() {
    studentTable.innerHTML = "";

    const searchText = searchInput.value.toLowerCase().trim();

    const filteredStudents = students
        .map((student, index) => ({ student, index }))
        .filter(({ student }) => {
            return (
                student.name.toLowerCase().includes(searchText) ||
                student.rollNo.toLowerCase().includes(searchText)
            );
        });

    document.getElementById("emptyMessage").textContent =
        filteredStudents.length === 0
            ? "No student records found."
            : "";

    filteredStudents.forEach(({ student, index }) => {
        const row = document.createElement("tr");

        // Create cells safely using textContent
        [
            student.rollNo,
            student.name,
            student.email,
            student.age,
            student.course
        ].forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.className = "edit-btn";
        editBtn.type = "button";

        editBtn.addEventListener("click", function() {
            editStudent(index);
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";
        deleteBtn.type = "button";

        deleteBtn.addEventListener("click", function() {
            deleteStudent(index);
        });

        actionCell.append(editBtn, deleteBtn);
        row.appendChild(actionCell);
        studentTable.appendChild(row);
    });
}


// 6. Add or update student (CREATE + UPDATE)
function saveStudent(event) {
    event.preventDefault();

    const student = {
        rollNo: rollNoInput.value.trim(),
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        age: Number(ageInput.value),
        course: courseInput.value
    };

    // Validate fields
    if (
        !student.rollNo ||
        !student.name ||
        !student.email ||
        !ageInput.value ||
        !student.course
    ) {
        showMessage("Please fill all fields.", "red");
        return;
    }

    if (!/^[A-Za-z ]+$/.test(student.name)) {
        showMessage("Name must contain only letters and spaces.", "red");
        return;
    }

    if (!emailInput.checkValidity()) {
        showMessage("Enter a valid email address.", "red");
        return;
    }

    if (
        !Number.isInteger(student.age) ||
        student.age < 1 ||
        student.age > 120
    ) {
        showMessage("Enter a valid age between 1 and 120.", "red");
        return;
    }

    // Prevent duplicate roll numbers
    const duplicate = students.some((s, index) => {
        return (
            s.rollNo.toLowerCase() === student.rollNo.toLowerCase() &&
            index !== editIndex
        );
    });

    if (duplicate) {
        showMessage("Roll number already exists.", "red");
        return;
    }

    const previousStudents = [...students];

    if (editIndex === -1) {
        // CREATE
        students.push(student);
    } else {
        // UPDATE
        students[editIndex] = student;
    }

    if (!saveStudents()) {
        students = previousStudents;
        return;
    }

    showMessage(
        editIndex === -1
            ? "Student added successfully!"
            : "Student updated successfully!",
        "green"
    );

    resetForm();
    displayStudents();
}


// 7. Edit student
function editStudent(index) {
    const student = students[index];

    rollNoInput.value = student.rollNo;
    nameInput.value = student.name;
    emailInput.value = student.email;
    ageInput.value = student.age;
    courseInput.value = student.course;

    editIndex = index;

    submitBtn.textContent = "Update Student";
    formTitle.textContent = "Update Student";

    showMessage("", "");

    form.scrollIntoView({ behavior: "smooth" });
}


// 8. Delete student (DELETE)
function deleteStudent(index) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this student?"
    );

    if (!confirmDelete) {
        return;
    }

    const previousStudents = [...students];

    students.splice(index, 1);

    if (!saveStudents()) {
        students = previousStudents;
        return;
    }

    resetForm();
    showMessage("Student deleted successfully!", "green");
    displayStudents();
}


// 9. Reset form
function resetForm() {
    form.reset();

    editIndex = -1;

    submitBtn.textContent = "Add Student";
    formTitle.textContent = "Add Student";
}


// 10. Event listeners
form.addEventListener("submit", saveStudent);

cancelBtn.addEventListener("click", function() {
    resetForm();
    showMessage("", "");
});

searchInput.addEventListener("input", displayStudents);


// 11. Display saved students when page loads
displayStudents();