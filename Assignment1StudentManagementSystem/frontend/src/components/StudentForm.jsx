
import React, { useState, useEffect } from "react";

// Task 1: Empty form
const emptyForm = {
    id: "",
    name: "",
    email: "",
    branch: "CSE",
    semester: "",
    mobile: ""
};

// Task 2: Student Form Component
function StudentForm({ onSubmit, initialData, onCancel }) {

    // Task 3: Store form data
    const [formData, setFormData] = useState(emptyForm);

    // Task 4: Load data when editing
    useEffect(() => {

        if (initialData) {
            setFormData(initialData);
        } else {
            setFormData(emptyForm);
        }

    }, [initialData]);

    // Task 5: Handle input changes
    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData({
            ...formData,
            [name]: value
        });

    };

    // Task 6: Submit form
    const handleSubmit = async (e) => {

        e.preventDefault();

        const success = await onSubmit(formData);

        if (success && !initialData) {
            setFormData(emptyForm);
        }

    };

    return (

        <div className="form-container">

            <h2>
                {initialData ? "Update Student" : "Add Student"}
            </h2>

            <form onSubmit={handleSubmit}>

                <label>Student ID</label>

                <input
                    type="number"
                    name="id"
                    placeholder="Enter Student ID"
                    value={formData.id}
                    onChange={handleChange}
                    required
                    min="1"
                    disabled={!!initialData}
                />

                <label>Student Name</label>

                <input
                    type="text"
                    name="name"
                    placeholder="Enter Name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                />

                <label>Email</label>

                <input
                    type="email"
                    name="email"
                    placeholder="Enter Email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                />

                <label>Branch</label>

                <select
                    name="branch"
                    value={formData.branch}
                    onChange={handleChange}
                >
                    <option value="CSE">CSE</option>
                    <option value="CS">CS</option>
                    <option value="IT">IT</option>
                    <option value="ECE">ECE</option>
                </select>

                <label>Semester</label>

                <input
                    type="number"
                    name="semester"
                    placeholder="Enter Semester"
                    min="1"
                    max="8"
                    value={formData.semester}
                    onChange={handleChange}
                    required
                />

                <label>Mobile Number</label>

                <input
                    type="tel"
                    name="mobile"
                    placeholder="Enter 10 digit mobile number"
                    pattern="[0-9]{10}"
                    value={formData.mobile}
                    onChange={handleChange}
                    required
                />

                <button type="submit">
                    {initialData ? "Update Student" : "Add Student"}
                </button>

                {initialData && (

                    <button
                        type="button"
                        className="cancel-btn"
                        onClick={onCancel}
                    >
                        Cancel
                    </button>

                )}

            </form>

        </div>

    );
}

export default StudentForm;
