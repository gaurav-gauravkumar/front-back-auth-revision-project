// src/components/UltimateFormWithUseState.jsx
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  setName,
  setCountry,
  setGender,
  toggleHobby,
  resetForm,
  addEntry,
  deleteEntry as deleteLocalEntry,
  setEntries,
  editEntry,
} from "../features/formSlice";
import { useNavigate, useLocation } from "react-router-dom";
import {
  useGetEntriesQuery,
  useAddEntryMutation,
  useDeleteEntryMutation,
  useUpdateEntryMutation,
  useLoginMutation,
  useRegisterMutation,
} from "../features/apiSlice";

export default function UltimateFormWithUseState() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  // Redux form state
  const { name, country, gender, hobbies, errors, entries } = useSelector(
    (state) => state.form
  );

  // local
  const [tempNote, setTempNote] = useState("");
  const [showAPI, setShowAPI] = useState(true);

  // LOGIN / REGISTER local state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem("token"));
  const [showLoginForm, setShowLoginForm] = useState(!isLoggedIn);

  // RTK Query
  const {
    data: apiEntries,
    isLoading: apiLoading,
    isError: apiError,
    refetch,
  } = useGetEntriesQuery(undefined, { skip: !isLoggedIn });

  const [addEntryApi, { isLoading: adding }] = useAddEntryMutation();
  const [deleteEntryApi] = useDeleteEntryMutation();
  const [updateEntryApi] = useUpdateEntryMutation();

  const [loginApi] = useLoginMutation();
  const [registerApi] = useRegisterMutation();

  // keep URL in sync
  useEffect(() => {
    let query = `?name=${encodeURIComponent(
      name || ""
    )}&country=${encodeURIComponent(country || "")}&gender=${encodeURIComponent(
      gender || ""
    )}`;
    hobbies.forEach((h) => (query += `&hobby=${encodeURIComponent(h)}`));
    navigate(query, { replace: true });
  }, [name, country, gender, hobbies, navigate]);

  // sync server entries to redux
  useEffect(() => {
    if (apiEntries && Array.isArray(apiEntries)) {
      const normalized = apiEntries.map((e) => {
        let parsedHobbies = [];
        try {
          parsedHobbies =
            typeof e.hobbies === "string"
              ? JSON.parse(e.hobbies)
              : e.hobbies ?? [];
        } catch {
          parsedHobbies = [];
        }
        return { ...e, hobbies: parsedHobbies };
      });
      dispatch(setEntries(normalized));
    }
  }, [apiEntries, dispatch]);

  // validation
  const validate = () => {
    const errs = {};
    if (!name || !name.trim()) errs.name = "Name is required";
    if (!gender) errs.gender = "Please select gender";
    return errs;
  };

  // handle submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isLoggedIn) {
      alert("Please login first!");
      return;
    }

    const errs = validate();
    if (Object.keys(errs).length) {
      alert("Fix errors before submit!");
      return;
    }

    const payload = { name, country, gender, hobbies };

    try {
      const created = await addEntryApi(payload).unwrap();
      if (created && created.id) {
        dispatch(addEntry(created));
      } else {
        dispatch(addEntry());
      }
      dispatch(resetForm());
      setTempNote("");
      refetch();
    } catch (err) {
      console.error("Add failed", err);
      alert("Failed to add entry to server. Saved locally.");
      dispatch(addEntry());
      dispatch(resetForm());
    }
  };

  // delete handler
  const handleDelete = async (id) => {
    dispatch(deleteLocalEntry(id));
    try {
      await deleteEntryApi(id).unwrap();
      refetch();
    } catch (err) {
      console.error("Delete failed", err);
      alert("Server delete failed. Removed locally.");
    }
  };

  // update handler
  const handleUpdate = async (id) => {
    const entry = entries.find((e) => e.id === id);
    if (!entry) return;
    dispatch(setName(entry.name));
    dispatch(setCountry(entry.country || "India"));
    dispatch(setGender(entry.gender || ""));
    dispatch(editEntry(id));
  };

  // handle login
  const handleLogin = async () => {
    try {
      const res = await loginApi({ email, password }).unwrap();
      localStorage.setItem("token", res.token);
      setIsLoggedIn(true);
      setShowLoginForm(false);
      refetch();
      alert("Login successful!");
    } catch (err) {
      console.error(err);
      alert("Login failed!");
    }
  };

  // handle register
  const handleRegister = async () => {
    try {
      const res = await registerApi({ email, password }).unwrap();
      alert("Register successful! You can login now.");
    } catch (err) {
      console.error(err);
      alert("Register failed!");
    }
  };

  return (
    <div style={{ padding: 16 }}>
      <h2>Ultimate Form with useState + RTK Query + Auth</h2>

      {!isLoggedIn && showLoginForm && (
        <div
          style={{ border: "1px solid #ccc", padding: 12, marginBottom: 20 }}
        >
          <h3>Login / Register</h3>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <br />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <br />
          <button onClick={handleLogin}>Login</button>
          <button onClick={handleRegister}>Register</button>
        </div>
      )}

      {/* === Original form stays below === */}
      <form onSubmit={handleSubmit}>
        <label>Name:</label>
        <input
          type="text"
          value={name}
          onChange={(e) => dispatch(setName(e.target.value))}
        />
        {errors.name && <p style={{ color: "red" }}>{errors.name}</p>}
        <br />
        <label>Country:</label>
        <select
          value={country}
          onChange={(e) => dispatch(setCountry(e.target.value))}
        >
          <option>India</option>
          <option>USA</option>
          <option>UK</option>
        </select>
        <br />
        <label>Gender:</label>
        <input
          type="radio"
          name="gender"
          value="Male"
          checked={gender === "Male"}
          onChange={(e) => dispatch(setGender(e.target.value))}
        />{" "}
        Male
        <input
          type="radio"
          name="gender"
          value="Female"
          checked={gender === "Female"}
          onChange={(e) => dispatch(setGender(e.target.value))}
        />{" "}
        Female
        {errors.gender && <p style={{ color: "red" }}>{errors.gender}</p>}
        <br />
        <label>Hobbies:</label>
        <input
          type="checkbox"
          checked={hobbies.includes("Cricket")}
          onChange={() => dispatch(toggleHobby("Cricket"))}
        />{" "}
        Cricket
        <input
          type="checkbox"
          checked={hobbies.includes("Music")}
          onChange={() => dispatch(toggleHobby("Music"))}
        />{" "}
        Music
        <br />
        <label>Temporary Note (local):</label>
        <input
          type="text"
          value={tempNote}
          onChange={(e) => setTempNote(e.target.value)}
          placeholder="Type something..."
        />
        <p style={{ color: "blue" }}>Live: {tempNote}</p>
        <div style={{ marginTop: 10 }}>
          <button type="submit" disabled={adding}>
            {adding ? "Adding..." : "Submit"}
          </button>
          <button type="button" onClick={() => dispatch(resetForm())}>
            Reset
          </button>
        </div>
      </form>

      <hr />

      <h3>Entries (Server preferred)</h3>
      {apiLoading && <p>Loading from server...</p>}
      {apiError && (
        <p style={{ color: "orange" }}>
          Server not available — showing local data
        </p>
      )}

      <ul>
        {entries.length === 0 && <li>No entries yet</li>}
        {entries.map((entry) => (
          <li key={entry.id} style={{ marginBottom: 8 }}>
            <b>{entry.name}</b> — {entry.gender} — {entry.country} —{" "}
            {Array.isArray(entry.hobbies)
              ? entry.hobbies.join(", ")
              : String(entry.hobbies)}
            <div style={{ display: "inline-block", marginLeft: 8 }}>
              <button onClick={() => handleUpdate(entry.id)}>Edit</button>
              <button onClick={() => handleDelete(entry.id)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>

      <hr />
      <h3>URL Query:</h3>
      <p>{location.search}</p>
    </div>
  );
}
