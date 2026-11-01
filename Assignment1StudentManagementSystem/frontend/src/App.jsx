// import { useState } from 'react'
// import heroImg from './assets/hero.png'
// import reactLogo from './assets/react.svg'
// import viteLogo from './assets/vite.svg'
// import './App.css'

// function App() {
//   const [count, setCount] = useState(0)

//   return (
//     <>
//       <section id="center">
//         <div className="hero">
//           <img src={heroImg} className="base" width="170" height="179" alt="" />
//           <img src={reactLogo} className="framework" alt="React logo" />
//           <img src={viteLogo} className="vite" alt="Vite logo" />
//         </div>
//         <div>
//           <h1>Get started</h1>
//           <p>
//             Edit <code>src/App.jsx</code> and save to test <code>HMR</code>
//           </p>
//         </div>
//         <button
//           type="button"
//           className="counter"
//           onClick={() => setCount((count) => count + 1)}
//         >
//           Count is {count}
//         </button>
//       </section>

//       <div className="ticks"></div>

//       <section id="next-steps">
//         <div id="docs">
//           <svg className="icon" role="presentation" aria-hidden="true">
//             <use href="/icons.svg#documentation-icon"></use>
//           </svg>
//           <h2>Documentation</h2>
//           <p>Your questions, answered</p>
//           <ul>
//             <li>
//               <a href="https://vite.dev/" target="_blank">
//                 <img className="logo" src={viteLogo} alt="" />
//                 Explore Vite
//               </a>
//             </li>
//             <li>
//               <a href="https://react.dev/" target="_blank">
//                 <img className="button-icon" src={reactLogo} alt="" />
//                 Learn more
//               </a>
//             </li>
//           </ul>
//         </div>
//         <div id="social">
//           <svg className="icon" role="presentation" aria-hidden="true">
//             <use href="/icons.svg#social-icon"></use>
//           </svg>
//           <h2>Connect with us</h2>
//           <p>Join the Vite community</p>
//           <ul>
//             <li>
//               <a href="https://github.com/vitejs/vite" target="_blank">
//                 <svg
//                   className="button-icon"
//                   role="presentation"
//                   aria-hidden="true"
//                 >
//                   <use href="/icons.svg#github-icon"></use>
//                 </svg>
//                 GitHub
//               </a>
//             </li>
//             <li>
//               <a href="https://chat.vite.dev/" target="_blank">
//                 <svg
//                   className="button-icon"
//                   role="presentation"
//                   aria-hidden="true"
//                 >
//                   <use href="/icons.svg#discord-icon"></use>
//                 </svg>
//                 Discord
//               </a>
//             </li>
//             <li>
//               <a href="https://x.com/vite_js" target="_blank">
//                 <svg
//                   className="button-icon"
//                   role="presentation"
//                   aria-hidden="true"
//                 >
//                   <use href="/icons.svg#x-icon"></use>
//                 </svg>
//                 X.com
//               </a>
//             </li>
//             <li>
//               <a href="https://bsky.app/profile/vite.dev" target="_blank">
//                 <svg
//                   className="button-icon"
//                   role="presentation"
//                   aria-hidden="true"
//                 >
//                   <use href="/icons.svg#bluesky-icon"></use>
//                 </svg>
//                 Bluesky
//               </a>
//             </li>
//           </ul>
//         </div>
//       </section>

//       <div className="ticks"></div>
//       <section id="spacer"></section>
//     </>
//   )
// }

// export default App



import React, { useState, useEffect } from "react";

import StudentForm from "./components/StudentForm";
import StudentList from "./components/StudentList";
import SearchStudent from "./components/SearchStudent";

import "./App.css";

// Backend URL
const API = "http://localhost:5000/api/students";

// Task 1: Main App Component
function App() {

    // Task 2: Store all students
    const [students, setStudents] = useState([]);

    // Task 3: Store search text
    const [search, setSearch] = useState("");

    // Task 4: Store selected student for editing
    const [editingStudent, setEditingStudent] = useState(null);

    // Task 5: Store messages
    const [message, setMessage] = useState("");

    // Task 6: Fetch students from backend
    const fetchStudents = async () => {

        try {

            const response = await fetch(API);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            setStudents(data);

        } catch (error) {

            setMessage("Unable to connect to backend");

        }

    };

    // Task 7: useEffect
    useEffect(() => {

        fetchStudents();

    }, []);

    // Task 8: Add or Update student
    const handleSubmit = async (student) => {

        try {

            const isEditing = !!editingStudent;

            const url = isEditing
                ? `${API}/${editingStudent.id}`
                : API;

            const response = await fetch(url, {

                method: isEditing ? "PUT" : "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(student)

            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            setMessage(data.message);

            setEditingStudent(null);

            await fetchStudents();

            return true;

        } catch (error) {

            setMessage(error.message);

            return false;

        }

    };

    // Task 9: Edit student
    const handleEdit = (student) => {

        setEditingStudent(student);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    };

    // Task 10: Delete student
    const handleDelete = async (id) => {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this student?"
        );

        if (!confirmDelete) {
            return;
        }

        try {

            const response = await fetch(`${API}/${id}`, {
                method: "DELETE"
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            setMessage(data.message);

            await fetchStudents();

        } catch (error) {

            setMessage(error.message);

        }

    };

    // Task 11: Search by ID or name
    const filteredStudents = students.filter((student) => {

        return (

            String(student.id).includes(search.trim()) ||

            student.name.toLowerCase().includes(
                search.trim().toLowerCase()
            )

        );

    });

    // Task 12: Display application
    return (

        <div className="app">

            <header>

                <h1>Student Management System</h1>

                <p>Manage Student Records Easily</p>

            </header>

            <main>

                {message && (

                    <div className="message">

                        <span>{message}</span>

                        <button onClick={() => setMessage("")}>
                            ×
                        </button>

                    </div>

                )}

                <StudentForm
                    onSubmit={handleSubmit}
                    initialData={editingStudent}
                    onCancel={() => setEditingStudent(null)}
                />

                <SearchStudent
                    search={search}
                    setSearch={setSearch}
                />

                <StudentList
                    students={filteredStudents}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                />

            </main>

            <footer>

                <p>
                    Student Management System | React + Node.js
                </p>

            </footer>

        </div>

    );

}

export default App;

