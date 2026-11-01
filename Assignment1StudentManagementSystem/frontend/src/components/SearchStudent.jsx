
import React from "react";

// Task 1: Search Component
function SearchStudent({ search, setSearch }) {

    return (

        <div className="search-container">

            <h2>Search Students</h2>

            <input
                type="text"
                placeholder="Search by Student ID or Name"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />

        </div>

    );

}

export default SearchStudent;
