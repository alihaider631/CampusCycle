
import { useEffect, useState } from "react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from "recharts";

import "./App.css";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const tableCellStyle = {
  padding: "12px",
  borderBottom: "1px solid #263244",
  color: "#cbd5e1",
  whiteSpace: "nowrap"
};

// Convert escaped Markdown into normal Markdown
function cleanMarkdownLine(line) {
  return line
    .replace(/\\#/g, "#")
    .replace(/\\\*/g, "*")
    .replace(/\\\+/g, "+")
    .replace(/\\_/g, "_")
    .replace(/\\\[/g, "[")
    .replace(/\\\]/g, "]")
    .replace(/&nbsp;/g, " ")
    .trimEnd();
}

// Render bold, italic and inline code safely
function renderInlineMarkdown(text, keyPrefix = "inline") {
  const cleaned = text
    .replace(/\\\*/g, "*")
    .replace(/\\_/g, "_")
    .replace(/\\`/g, "`")
    .replace(/\\#/g, "#")
    .replace(/\\\[/g, "[")
    .replace(/\\\]/g, "]");

  const pattern = /(\*\*[^*]+\*\*|__[^_]+__|\*[^*]+\*|_[^_]+_|`[^`]+`)/g;

  const parts = cleaned.split(pattern);

  return parts.map((part, index) => {
    if (
      (part.startsWith("**") && part.endsWith("**")) ||
      (part.startsWith("__") && part.endsWith("__"))
    ) {
      return (
        <strong key={`${keyPrefix}-${index}`}>
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (
      (part.startsWith("*") && part.endsWith("*")) ||
      (part.startsWith("_") && part.endsWith("_"))
    ) {
      return (
        <em key={`${keyPrefix}-${index}`}>
          {part.slice(1, -1)}
        </em>
      );
    }

    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={`${keyPrefix}-${index}`}
          style={{
            background: "#202a39",
            padding: "2px 6px",
            borderRadius: "4px",
            color: "#fca5a5"
          }}
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    return part;
  });
}

// Render complete Markdown responses
function renderMarkdown(markdown) {
  if (!markdown) return null;

  const lines = markdown
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map(cleanMarkdownLine);

  const elements = [];
  let paragraph = [];
  let bulletItems = [];
  let orderedItems = [];

  const flushParagraph = () => {
    if (paragraph.length) {
      elements.push(
        <p
          key={`paragraph-${elements.length}`}
          style={{
            margin: "0 0 15px",
            lineHeight: "1.8",
            color: "#d1d9e6"
          }}
        >
          {renderInlineMarkdown(
            paragraph.join(" "),
            `paragraph-${elements.length}`
          )}
        </p>
      );

      paragraph = [];
    }
  };

  const flushBullets = () => {
    if (bulletItems.length) {
      elements.push(
        <ul
          key={`bullets-${elements.length}`}
          style={{
            margin: "0 0 18px",
            paddingLeft: "25px",
            lineHeight: "1.8",
            color: "#d1d9e6"
          }}
        >
          {bulletItems.map((item, index) => (
            <li
              key={index}
              style={{ marginBottom: "7px" }}
            >
              {renderInlineMarkdown(item, `bullet-${index}`)}
            </li>
          ))}
        </ul>
      );

      bulletItems = [];
    }
  };

  const flushOrdered = () => {
    if (orderedItems.length) {
      elements.push(
        <ol
          key={`ordered-${elements.length}`}
          style={{
            margin: "0 0 18px",
            paddingLeft: "25px",
            lineHeight: "1.8",
            color: "#d1d9e6"
          }}
        >
          {orderedItems.map((item, index) => (
            <li
              key={index}
              style={{ marginBottom: "7px" }}
            >
              {renderInlineMarkdown(item, `ordered-${index}`)}
            </li>
          ))}
        </ol>
      );

      orderedItems = [];
    }
  };

  const flushAll = () => {
    flushParagraph();
    flushBullets();
    flushOrdered();
  };

  lines.forEach((line) => {
    const trimmed = line.trim();

    if (!trimmed) {
      flushAll();
      return;
    }

    const headingMatch = trimmed.match(/^(#{1,6})\s+(.+)$/);

    if (headingMatch) {
      flushAll();

      const level = headingMatch[1].length;
      const headingText = headingMatch[2];

      const headingStyle = {
        margin: "22px 0 12px",
        color: "#f1f5f9",
        lineHeight: "1.4",
        fontWeight: 700
      };

      if (level === 1) {
        elements.push(
          <h2 key={`heading-${elements.length}`} style={headingStyle}>
            {renderInlineMarkdown(headingText)}
          </h2>
        );
      } else if (level === 2) {
        elements.push(
          <h3
            key={`heading-${elements.length}`}
            style={{ ...headingStyle, fontSize: "20px" }}
          >
            {renderInlineMarkdown(headingText)}
          </h3>
        );
      } else {
        elements.push(
          <h4
            key={`heading-${elements.length}`}
            style={{ ...headingStyle, fontSize: "17px" }}
          >
            {renderInlineMarkdown(headingText)}
          </h4>
        );
      }

      return;
    }

    const bulletMatch = trimmed.match(/^[-*+]\s+(.+)$/);

    if (bulletMatch) {
      flushParagraph();
      flushOrdered();
      bulletItems.push(bulletMatch[1]);
      return;
    }

    const orderedMatch = trimmed.match(/^\d+[.)]\s+(.+)$/);

    if (orderedMatch) {
      flushParagraph();
      flushBullets();
      orderedItems.push(orderedMatch[1]);
      return;
    }

    flushBullets();
    flushOrdered();

    paragraph.push(trimmed);
  });

  flushAll();

  return elements;
}

// Automatically insert / while typing DDMMYYYY
function formatDateInput(value) {
  const digits = value.replace(/\D/g, "").slice(0, 8);

  if (digits.length <= 2) {
    return digits;
  }

  if (digits.length <= 4) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }

  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

// Convert DD/MM/YYYY into YYYY-MM-DD
function convertDateToISO(value) {
  if (!value || !value.trim()) return "";

  const match = value.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);

  if (!match) return null;

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);

  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function getDateFilterError(startDate, endDate) {
  const startISO = convertDateToISO(startDate);
  const endISO = convertDateToISO(endDate);

  if (
    (startDate && !startISO) ||
    (endDate && !endISO)
  ) {
    return "Enter a valid date using DD/MM/YYYY format.";
  }

  if (startISO && endISO && startISO > endISO) {
    return "Start date must be on or before the end date.";
  }

  return "";
}

function buildFilterQuery(year, season, startDate, endDate) {
  const params = new URLSearchParams();

  if (year !== "All") params.set("year", year);
  if (season !== "All") params.set("season", season);

  const startISO = convertDateToISO(startDate);
  const endISO = convertDateToISO(endDate);

  if (startISO) params.set("start_date", startISO);
  if (endISO) params.set("end_date", endISO);

  return params.toString();
}

function App() {
  const [summary, setSummary] = useState(null);
  const [hourlyData, setHourlyData] = useState([]);
  const [seasonalData, setSeasonalData] = useState([]);
  const [weatherData, setWeatherData] = useState([]);
  const [weekdayData, setWeekdayData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [temperatureData, setTemperatureData] = useState([]);
  const [humidityData, setHumidityData] = useState([]);
  const [windspeedData, setWindspeedData] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeSection, setActiveSection] = useState("dashboard");

  const [globalYear, setGlobalYear] = useState("All");
  const [globalSeason, setGlobalSeason] = useState("All");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [selectedSeason, setSelectedSeason] = useState("All");
  const [selectedWeather, setSelectedWeather] = useState("All");
  const [selectedMonth, setSelectedMonth] = useState("All");

  const [prediction, setPrediction] = useState(null);
  const [predicting, setPredicting] = useState(false);
  const [predictionError, setPredictionError] = useState("");

  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [asking, setAsking] = useState(false);
  const [assistantError, setAssistantError] = useState("");

  const [rentalRecords, setRentalRecords] = useState([]);
  const [recordsLoading, setRecordsLoading] = useState(false);
  const [recordsError, setRecordsError] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [sortBy, setSortBy] = useState("datetime");
  const [sortOrder, setSortOrder] = useState("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);

  // Working Day and Weekend are calculated automatically.
  // Both temperature inputs preserve raw text while typing.
  const [predictionInputs, setPredictionInputs] = useState({
    season: 2,
    holiday: 0,
    weather: 1,
    temp: "25",
    atemp: "27",
    humidity: 50,
    windspeed: 10,
    year: 2012,
    month: 6,
    hour: 17,
    weekday: 2
  });

  const dateError = getDateFilterError(startDate, endDate);

  const isWeekend =
    predictionInputs.weekday === 0 ||
    predictionInputs.weekday === 6;

  const calculatedWeekend = isWeekend ? 1 : 0;

  const calculatedWorkingDay =
    !isWeekend && predictionInputs.holiday === 0 ? 1 : 0;

  useEffect(() => {
    const sectionIds = [
      "dashboard",
      "analytics",
      "rental-records",
      "prediction",
      "assistant"
    ];

    let ticking = false;

    const updateActiveSection = () => {
      const activationPoint = 160;
      let currentSection = "dashboard";

      for (const id of sectionIds) {
        const section = document.getElementById(id);

        if (section) {
          const position = section.getBoundingClientRect().top;

          if (position <= activationPoint) {
            currentSection = id;
          }
        }
      }

      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 5
      ) {
        currentSection = "assistant";
      }

      setActiveSection(currentSection);
      ticking = false;
    };

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateActiveSection);
        ticking = true;
      }
    };

    updateActiveSection();

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (dateError) {
        setError("");
        setLoading(false);
        return;
      }

      setError("");
      setLoading(true);

      try {
        const filterQuery = buildFilterQuery(
          globalYear,
          globalSeason,
          startDate,
          endDate
        );

        const endpoints = [
          "summary",
          "hourly-demand",
          "seasonal-demand",
          "weather-demand",
          "weekday-demand",
          "monthly-demand",
          "temperature-demand",
          "humidity-demand",
          "windspeed-demand"
        ];

        const responses = await Promise.all(
          endpoints.map((endpoint) =>
            fetch(
              `${API}/${endpoint}${filterQuery ? `?${filterQuery}` : ""}`
            )
          )
        );

        if (responses.some((response) => !response.ok)) {
          throw new Error("Unable to load filtered dashboard data.");
        }

        const results = await Promise.all(
          responses.map((response) => response.json())
        );

        setSummary(results[0]);
        setHourlyData(results[1]);
        setSeasonalData(results[2]);
        setWeatherData(results[3]);
        setWeekdayData(results[4]);
        setMonthlyData(results[5]);
        setTemperatureData(results[6]);
        setHumidityData(results[7]);
        setWindspeedData(results[8]);

      } catch {
        setError("Could not load dashboard data. Check the backend connection.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [globalYear, globalSeason, startDate, endDate, dateError]);

  useEffect(() => {
    const fetchRentalRecords = async () => {
      if (dateError) {
        setRecordsError(dateError);
        setRecordsLoading(false);
        return;
      }

      setRecordsLoading(true);
      setRecordsError("");

      try {
        const params = new URLSearchParams({
          search: appliedSearch,
          sort_by: sortBy,
          order: sortOrder,
          page: String(currentPage),
          page_size: String(pageSize)
        });

        if (globalYear !== "All") {
          params.set("year", globalYear);
        }

        if (globalSeason !== "All") {
          params.set("season", globalSeason);
        }

        const startISO = convertDateToISO(startDate);
        const endISO = convertDateToISO(endDate);

        if (startISO) {
          params.set("start_date", startISO);
        }

        if (endISO) {
          params.set("end_date", endISO);
        }

        const response = await fetch(
          `${API}/rental-records?${params.toString()}`
        );

        if (!response.ok) {
          throw new Error("Could not load rental records.");
        }

        const data = await response.json();

        setRentalRecords(data.records || []);
        setTotalRecords(data.total_records || 0);

      } catch (err) {
        setRecordsError(err.message);
      } finally {
        setRecordsLoading(false);
      }
    };

    fetchRentalRecords();
  }, [
    appliedSearch,
    sortBy,
    sortOrder,
    currentPage,
    pageSize,
    globalYear,
    globalSeason,
    startDate,
    endDate,
    dateError
  ]);

  const filteredSeasonalData =
    selectedSeason === "All"
      ? seasonalData
      : seasonalData.filter(
          (item) => item.season === selectedSeason
        );

  const filteredWeatherData =
    selectedWeather === "All"
      ? weatherData
      : weatherData.filter(
          (item) => item.weather === selectedWeather
        );

  const filteredMonthlyData =
    selectedMonth === "All"
      ? monthlyData
      : monthlyData.filter(
          (item) => item.month === selectedMonth
        );

  const peakDemand = hourlyData.length
    ? hourlyData.reduce((highest, current) =>
        current.average_rentals > highest.average_rentals
          ? current
          : highest
      )
    : null;

  const lowestDemand = hourlyData.length
    ? hourlyData.reduce((lowest, current) =>
        current.average_rentals < lowest.average_rentals
          ? current
          : lowest
      )
    : null;

  // Preserve both temperature values as text while typing.
  // Other numeric inputs continue to be converted to numbers.
  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setPredictionInputs((previous) => ({
      ...previous,
      [name]:
        name === "temp" || name === "atemp"
          ? value
          : Number(value)
    }));

    setPrediction(null);
    setPredictionError("");
  };

  const handleNumericBlur = (event) => {
    const { name, value } = event.target;

    // Preserve both temperature fields as text.
    if (name === "temp" || name === "atemp") {
      return;
    }

    if (value === "") {
      event.target.value = "0";

      setPredictionInputs((previous) => ({
        ...previous,
        [name]: 0
      }));

      return;
    }

    const normalizedValue = Number(value);

    event.target.value = String(normalizedValue);

    setPredictionInputs((previous) => ({
      ...previous,
      [name]: normalizedValue
    }));
  };

  const handlePrediction = async () => {
    setPrediction(null);
    setPredictionError("");

    const temperatureText = String(predictionInputs.temp).trim();
    const feelingTemperatureText = String(predictionInputs.atemp).trim();

    const temperature = Number(temperatureText);
    const feelingTemperature = Number(feelingTemperatureText);

    // Actual Temperature must be within the supported range of 0°C to 41°C.
    if (
      temperatureText === "" ||
      temperatureText === "-" ||
      !Number.isFinite(temperature) ||
      temperature < 0 ||
      temperature > 41
    ) {
      setPredictionError(
        "Prediction unavailable. Temperature must be between 0°C and 41°C."
      );
      return;
    }

    // Feeling Temperature must be a valid numeric value.
    // Negative values are allowed.
    if (
      feelingTemperatureText === "" ||
      feelingTemperatureText === "-" ||
      !Number.isFinite(feelingTemperature)
    ) {
      setPredictionError(
        "Please enter a valid Feeling Temperature."
      );
      return;
    }

    setPredicting(true);

    try {
      const predictionPayload = {
        ...predictionInputs,
        temp: temperature,
        atemp: feelingTemperature,
        workingday: calculatedWorkingDay,
        is_weekend: calculatedWeekend
      };

      const response = await fetch(`${API}/predict`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(predictionPayload)
      });

      if (!response.ok) {
        throw new Error("Prediction request failed");
      }

      const data = await response.json();
      setPrediction(data.predicted_bicycle_rentals);

    } catch (err) {
      setPredictionError(err.message);
    } finally {
      setPredicting(false);
    }
  };

  const handleAsk = async () => {
    if (!question.trim()) {
      setAssistantError("Please enter a question.");
      return;
    }

    if (asking) return;

    setAsking(true);
    setAssistantError("");
    setAnswer("");

    try {
      const response = await fetch(`${API}/ask`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          question: question.trim()
        })
      });

      if (!response.ok) {
        throw new Error("Assistant request failed");
      }

      const data = await response.json();
      setAnswer(data.answer);

    } catch (err) {
      setAssistantError(err.message);
    } finally {
      setAsking(false);
    }
  };

  const handleSearch = (event) => {
    event.preventDefault();
    setCurrentPage(1);
    setAppliedSearch(searchInput.trim());
  };

  const handleSort = (column) => {
    if (sortBy === column) {
      setSortOrder((previous) =>
        previous === "asc" ? "desc" : "asc"
      );
    } else {
      setSortBy(column);
      setSortOrder("asc");
    }

    setCurrentPage(1);
  };

  const clearGlobalFilters = () => {
    setGlobalYear("All");
    setGlobalSeason("All");
    setStartDate("");
    setEndDate("");
    setCurrentPage(1);
  };

  const totalPages = Math.max(
    1,
    Math.ceil(totalRecords / pageSize)
  );

  const seasonName = (value) => {
    const names = {
      1: "Spring",
      2: "Summer",
      3: "Fall",
      4: "Winter"
    };

    return names[value] || value;
  };

  const weatherName = (value) => {
    const names = {
      1: "Clear",
      2: "Mist / Cloudy",
      3: "Light Rain / Snow",
      4: "Heavy Rain / Snow"
    };

    return names[value] || value;
  };

  const tableHeaders = [
    { key: "datetime", label: "Date & Time" },
    { key: "season", label: "Season" },
    { key: "weather", label: "Weather" },
    { key: "temp", label: "Temperature" },
    { key: "humidity", label: "Humidity" },
    { key: "windspeed", label: "Windspeed" },
    { key: "hour", label: "Hour" },
    { key: "count", label: "Rentals" }
  ];

  if (loading) {
    return <h2 className="loading">Loading CampusCycle...</h2>;
  }

  if (error) {
    return <h2 className="error">{error}</h2>;
  }

  return (
    <div className="dashboard">

      <aside className="sidebar">
        <h2 className="logo">CampusCycle</h2>

        <nav>
          <a
            href="#dashboard"
            className={activeSection === "dashboard" ? "active" : ""}
          >
            Dashboard
          </a>

          <a
            href="#analytics"
            className={activeSection === "analytics" ? "active" : ""}
          >
            Analytics
          </a>

          <a
            href="#rental-records"
            className={activeSection === "rental-records" ? "active" : ""}
          >
            Rental Records
          </a>

          <a
            href="#prediction"
            className={activeSection === "prediction" ? "active" : ""}
          >
            Prediction
          </a>

          <a
            href="#assistant"
            className={activeSection === "assistant" ? "active" : ""}
          >
            AI Assistant
          </a>
        </nav>

        <p className="sidebar-footer">
          Smart Bicycle Intelligence
        </p>
      </aside>

      <main className="main-content">

        <header className="topbar" id="dashboard">
          <div>
            <p className="eyebrow">
              CAMPUS MOBILITY INTELLIGENCE
            </p>

            <h1>Dashboard Overview</h1>

            <p className="subtitle">
              Understand bicycle rental demand through data and machine learning.
            </p>
          </div>

          <span className="status">
            ● System Connected
          </span>
        </header>

        <section
          className="panel"
          style={{ marginBottom: "25px" }}
        >
          <div className="panel-heading">
            <div>
              <h2>Dashboard Filters</h2>
              <p>
                Filter all dashboard statistics, charts and rental records.
              </p>
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: "15px",
              alignItems: "end"
            }}
          >
            <label>
              Year
              <select
                className="season-filter"
                style={{ width: "100%", marginTop: "8px" }}
                value={globalYear}
                onChange={(event) => {
                  setGlobalYear(event.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="All">All Years</option>
                <option value="2011">2011</option>
                <option value="2012">2012</option>
              </select>
            </label>

            <label>
              Season
              <select
                className="season-filter"
                style={{ width: "100%", marginTop: "8px" }}
                value={globalSeason}
                onChange={(event) => {
                  setGlobalSeason(event.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="All">All Seasons</option>
                <option value="1">Spring</option>
                <option value="2">Summer</option>
                <option value="3">Fall</option>
                <option value="4">Winter</option>
              </select>
            </label>

            <label>
              Start Date
              <input
                type="text"
                inputMode="numeric"
                maxLength={10}
                placeholder="DD/MM/YYYY"
                value={startDate}
                onChange={(event) => {
                  setStartDate(formatDateInput(event.target.value));
                  setCurrentPage(1);
                }}
                style={{
                  display: "block",
                  width: "100%",
                  marginTop: "8px",
                  padding: "10px",
                  borderRadius: "8px",
                  border: "1px solid #354154",
                  background: "#151b27",
                  color: "#ffffff"
                }}
              />
            </label>

            <label>
              End Date
              <input
                type="text"
                inputMode="numeric"
                maxLength={10}
                placeholder="DD/MM/YYYY"
                value={endDate}
                onChange={(event) => {
                  setEndDate(formatDateInput(event.target.value));
                  setCurrentPage(1);
                }}
                style={{
                  display: "block",
                  width: "100%",
                  marginTop: "8px",
                  padding: "10px",
                  borderRadius: "8px",
                  border: "1px solid #354154",
                  background: "#151b27",
                  color: "#ffffff"
                }}
              />
            </label>

            <button
              type="button"
              onClick={clearGlobalFilters}
            >
              Clear All Filters
            </button>
          </div>

          {dateError && (
            <p style={{ marginTop: "12px", color: "#ff7777" }}>
              {dateError}
            </p>
          )}

          <p style={{ marginTop: "15px", color: "#a6b2c3" }}>
            Type the numbers only. Date separators are added automatically.
          </p>
        </section>

        <section
          className="panel"
          style={{
            marginBottom: "25px",
            padding: "24px"
          }}
        >
          <div className="panel-heading">
            <div>
              <h2>Welcome to CampusCycle</h2>
              <p>
                Your smart platform for understanding bicycle-sharing demand.
              </p>
            </div>
          </div>

          <p
            style={{
              color: "#cbd5e1",
              lineHeight: "1.8",
              marginBottom: "20px"
            }}
          >
            CampusCycle is a data-driven bicycle demand intelligence system
            developed to explore bicycle rental patterns and support better
            campus mobility planning. It uses historical rental data,
            interactive visualizations, machine learning and an AI-powered
            research assistant to help users understand demand and make
            informed decisions about bicycle-sharing infrastructure.
          </p>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: "15px"
            }}
          >
            {[
              {
                title: "Dashboard",
                description: "View key rental statistics and apply data filters."
              },
              {
                title: "Analytics",
                description: "Explore demand patterns by hour, season, weather and more."
              },
              {
                title: "Rental Records",
                description: "Search, sort and examine individual rental records."
              },
              {
                title: "Demand Prediction",
                description: "Estimate bicycle rentals using a trained machine learning model."
              },
              {
                title: "AI Assistant",
                description: "Ask questions about bicycle sharing and cycling infrastructure."
              }
            ].map((item) => (
              <div
                key={item.title}
                style={{
                  background: "#151b27",
                  border: "1px solid #263244",
                  borderRadius: "10px",
                  padding: "16px"
                }}
              >
                <h3
                  style={{
                    color: "#f1f5f9",
                    fontSize: "15px",
                    marginBottom: "8px"
                  }}
                >
                  {item.title}
                </h3>

                <p
                  style={{
                    color: "#a6b2c3",
                    fontSize: "13px",
                    lineHeight: "1.6"
                  }}
                >
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="kpi-grid">

          <div className="kpi-card">
            <p>Total Rentals</p>
            <h2>{summary.total_rentals.toLocaleString()}</h2>
            <span>Recorded bicycle rentals</span>
          </div>

          <div className="kpi-card">
            <p>Average Hourly Demand</p>
            <h2>{summary.average_hourly_rentals}</h2>
            <span>Rentals per hour</span>
          </div>

          <div className="kpi-card">
            <p>Average Daily Demand</p>
            <h2>{summary.average_daily_rentals.toLocaleString()}</h2>
            <span>Rentals per day</span>
          </div>

          <div className="kpi-card">
            <p>Peak Demand</p>
            <h2>
              {summary.peak_demand_time || "N/A"}
            </h2>
            <span>Highest average rental hour</span>
          </div>

        </section>

        <section id="analytics">

          <div className="panel chart-panel">
            <div className="panel-heading">
              <div>
                <h2>24-Hour Bicycle Rental Demand</h2>
                <p>Average bicycle rentals across every hour of the day</p>
              </div>
            </div>

            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={hourlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#263244" />
                <XAxis
                  dataKey="hour"
                  stroke="#a6b2c3"
                  tickFormatter={(value) => `${value}:00`}
                />
                <YAxis stroke="#a6b2c3" />
                <Tooltip
                  cursor={false}
                  contentStyle={{
                    backgroundColor: "#151b27",
                    border: "1px solid #354154",
                    borderRadius: "8px",
                    color: "#ffffff"
                  }}
                  labelFormatter={(value) => `${value}:00`}
                  formatter={(value) => [
                    `${value} rentals`,
                    "Average demand"
                  ]}
                />
                <Bar
                  dataKey="average_rentals"
                  fill="#e34b4b"
                  activeBar={{ fill: "#ffffff", stroke: "none" }}
                  radius={[5, 5, 0, 0]}
                  maxBarSize={32}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="panel chart-panel">
            <div className="panel-heading">
              <div>
                <h2>Seasonal Bicycle Rental Demand</h2>
                <p>Compare average bicycle rentals across seasons</p>
              </div>

              <select
                value={selectedSeason}
                onChange={(event) => setSelectedSeason(event.target.value)}
                className="season-filter"
              >
                <option value="All">All Seasons</option>
                <option value="Spring">Spring</option>
                <option value="Summer">Summer</option>
                <option value="Fall">Fall</option>
                <option value="Winter">Winter</option>
              </select>
            </div>

            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={filteredSeasonalData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#263244" />
                <XAxis dataKey="season" stroke="#a6b2c3" />
                <YAxis stroke="#a6b2c3" />
                <Tooltip
                  cursor={false}
                  contentStyle={{
                    backgroundColor: "#151b27",
                    border: "1px solid #354154",
                    borderRadius: "8px",
                    color: "#ffffff"
                  }}
                  formatter={(value) => [
                    `${value} rentals`,
                    "Average demand"
                  ]}
                />
                <Bar
                  dataKey="average_rentals"
                  fill="#e34b4b"
                  activeBar={{ fill: "#ffffff", stroke: "none" }}
                  radius={[5, 5, 0, 0]}
                  maxBarSize={75}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="panel chart-panel">
            <div className="panel-heading">
              <div>
                <h2>Weather-Based Bicycle Rental Demand</h2>
                <p>
                  How different weather conditions relate to average rental demand
                </p>
              </div>

              <select
                value={selectedWeather}
                onChange={(event) => setSelectedWeather(event.target.value)}
                className="season-filter"
              >
                <option value="All">All Weather Conditions</option>
                <option value="Clear">Clear</option>
                <option value="Mist / Cloudy">Mist / Cloudy</option>
                <option value="Light Rain / Snow">Light Rain / Snow</option>
                <option value="Heavy Rain / Snow">Heavy Rain / Snow</option>
              </select>
            </div>

            <ResponsiveContainer width="100%" height={320}>
              <BarChart
                data={filteredWeatherData}
                margin={{
                  top: 10,
                  right: 20,
                  left: 5,
                  bottom: 35
                }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#263244" />
                <XAxis
                  dataKey="weather"
                  stroke="#a6b2c3"
                  interval={0}
                  angle={-12}
                  textAnchor="end"
                  height={65}
                  tick={{ fontSize: 11 }}
                />
                <YAxis stroke="#a6b2c3" />
                <Tooltip
                  cursor={false}
                  contentStyle={{
                    backgroundColor: "#151b27",
                    border: "1px solid #354154",
                    borderRadius: "8px",
                    color: "#ffffff"
                  }}
                  formatter={(value) => [
                    `${value} rentals`,
                    "Average demand"
                  ]}
                />
                <Bar
                  dataKey="average_rentals"
                  fill="#e34b4b"
                  activeBar={{ fill: "#ffffff", stroke: "none" }}
                  radius={[5, 5, 0, 0]}
                  maxBarSize={75}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="panel chart-panel">
            <div className="panel-heading">
              <div>
                <h2>Weekly Bicycle Rental Demand</h2>
                <p>
                  Comparison of average bicycle rentals across all seven days
                </p>
              </div>
            </div>

            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={weekdayData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#263244" />
                <XAxis dataKey="weekday" stroke="#a6b2c3" />
                <YAxis stroke="#a6b2c3" />
                <Tooltip
                  cursor={false}
                  contentStyle={{
                    backgroundColor: "#151b27",
                    border: "1px solid #354154",
                    borderRadius: "8px",
                    color: "#ffffff"
                  }}
                  formatter={(value) => [
                    `${value} rentals`,
                    "Average demand"
                  ]}
                />
                <Bar
                  dataKey="average_rentals"
                  fill="#e34b4b"
                  activeBar={{ fill: "#ffffff", stroke: "none" }}
                  radius={[5, 5, 0, 0]}
                  maxBarSize={75}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="panel chart-panel">
            <div className="panel-heading">
              <div>
                <h2>Monthly Bicycle Rental Demand</h2>
                <p>
                  Compare average bicycle rentals across all twelve months
                </p>
              </div>

              <select
                value={selectedMonth}
                onChange={(event) => setSelectedMonth(event.target.value)}
                className="season-filter"
              >
                <option value="All">All Months</option>
                {monthlyData.map((item) => (
                  <option key={item.month} value={item.month}>
                    {item.month}
                  </option>
                ))}
              </select>
            </div>

            <ResponsiveContainer width="100%" height={320}>
              <BarChart
                data={filteredMonthlyData}
                margin={{
                  top: 10,
                  right: 20,
                  left: 5,
                  bottom: 35
                }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#263244" />
                <XAxis
                  dataKey="month"
                  stroke="#a6b2c3"
                  interval={0}
                  angle={-25}
                  textAnchor="end"
                  height={65}
                  tick={{ fontSize: 11 }}
                />
                <YAxis stroke="#a6b2c3" />
                <Tooltip
                  cursor={false}
                  contentStyle={{
                    backgroundColor: "#151b27",
                    border: "1px solid #354154",
                    borderRadius: "8px",
                    color: "#ffffff"
                  }}
                  formatter={(value) => [
                    `${value} rentals`,
                    "Average demand"
                  ]}
                />
                <Bar
                  dataKey="average_rentals"
                  fill="#e34b4b"
                  activeBar={{ fill: "#ffffff", stroke: "none" }}
                  radius={[5, 5, 0, 0]}
                  maxBarSize={55}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="panel chart-panel">
            <div className="panel-heading">
              <div>
                <h2>Temperature-Based Bicycle Rental Demand</h2>
                <p>
                  How temperature ranges relate to average bicycle rentals
                </p>
              </div>
            </div>

            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={temperatureData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#263244" />
                <XAxis
                  dataKey="temperature_range"
                  stroke="#a6b2c3"
                />
                <YAxis stroke="#a6b2c3" />
                <Tooltip
                  cursor={false}
                  contentStyle={{
                    backgroundColor: "#151b27",
                    border: "1px solid #354154",
                    borderRadius: "8px",
                    color: "#ffffff"
                  }}
                  formatter={(value) => [
                    `${value} rentals`,
                    "Average demand"
                  ]}
                />
                <Bar
                  dataKey="average_rentals"
                  fill="#e34b4b"
                  activeBar={{ fill: "#ffffff", stroke: "none" }}
                  radius={[5, 5, 0, 0]}
                  maxBarSize={75}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="panel chart-panel">
            <div className="panel-heading">
              <div>
                <h2>Humidity-Based Bicycle Rental Demand</h2>
                <p>
                  How humidity levels relate to average bicycle rental demand
                </p>
              </div>
            </div>

            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={humidityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#263244" />
                <XAxis
                  dataKey="humidity_range"
                  stroke="#a6b2c3"
                />
                <YAxis stroke="#a6b2c3" />
                <Tooltip
                  cursor={false}
                  contentStyle={{
                    backgroundColor: "#151b27",
                    border: "1px solid #354154",
                    borderRadius: "8px",
                    color: "#ffffff"
                  }}
                  formatter={(value) => [
                    `${value} rentals`,
                    "Average demand"
                  ]}
                />
                <Bar
                  dataKey="average_rentals"
                  fill="#e34b4b"
                  activeBar={{ fill: "#ffffff", stroke: "none" }}
                  radius={[5, 5, 0, 0]}
                  maxBarSize={75}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="panel chart-panel">
            <div className="panel-heading">
              <div>
                <h2>Windspeed-Based Bicycle Rental Demand</h2>
                <p>
                  How different windspeed ranges relate to average bicycle rentals
                </p>
              </div>
            </div>

            <ResponsiveContainer width="100%" height={320}>
              <BarChart
                data={windspeedData}
                margin={{
                  top: 10,
                  right: 20,
                  left: 5,
                  bottom: 10
                }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#263244" />
                <XAxis
                  dataKey="windspeed_range"
                  stroke="#a6b2c3"
                />
                <YAxis stroke="#a6b2c3" />
                <Tooltip
                  cursor={false}
                  contentStyle={{
                    backgroundColor: "#151b27",
                    border: "1px solid #354154",
                    borderRadius: "8px",
                    color: "#ffffff"
                  }}
                  formatter={(value) => [
                    `${value} rentals`,
                    "Average demand"
                  ]}
                />
                <Bar
                  dataKey="average_rentals"
                  fill="#e34b4b"
                  activeBar={{ fill: "#ffffff", stroke: "none" }}
                  radius={[5, 5, 0, 0]}
                  maxBarSize={75}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="content-grid">

            <div className="panel information-panel">
              <h2>Peak Demand Analysis</h2>

              <div className="info-row">
                <span>Highest Demand Hour</span>
                <strong>{peakDemand ? `${peakDemand.hour}:00` : "N/A"}</strong>
              </div>

              <div className="info-row">
                <span>Average Rentals</span>
                <strong>{peakDemand ? peakDemand.average_rentals : "N/A"}</strong>
              </div>
            </div>

            <div className="panel information-panel">
              <h2>Lowest Demand Analysis</h2>

              <div className="info-row">
                <span>Lowest Demand Hour</span>
                <strong>{lowestDemand ? `${lowestDemand.hour}:00` : "N/A"}</strong>
              </div>

              <div className="info-row">
                <span>Average Rentals</span>
                <strong>{lowestDemand ? lowestDemand.average_rentals : "N/A"}</strong>
              </div>
            </div>

          </div>

          <div className="panel information-panel">
            <h2>Dataset Information</h2>

            <div className="info-row">
              <span>Total Records</span>
              <strong>{summary.total_records.toLocaleString()}</strong>
            </div>

            <div className="info-row">
              <span>Start Date</span>
              <strong>{summary.data_start_date || "N/A"}</strong>
            </div>

            <div className="info-row">
              <span>End Date</span>
              <strong>{summary.data_end_date || "N/A"}</strong>
            </div>

            <div className="info-row">
              <span>Peak Hour</span>
              <strong>
                {summary.peak_demand_hour !== null
                  ? `${summary.peak_demand_hour}:00`
                  : "N/A"}
              </strong>
            </div>
          </div>

        </section>

        <section className="panel" id="rental-records">
          <div className="panel-heading">
            <div>
              <h2>Rental Records</h2>
              <p>
                Search, sort and explore the filtered bicycle rental dataset.
              </p>
            </div>
          </div>

          <form
            onSubmit={handleSearch}
            style={{
              display: "flex",
              gap: "10px",
              flexWrap: "wrap",
              marginBottom: "20px"
            }}
          >
            <input
              type="text"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search date, season, weather or rental value..."
              style={{
                flex: "1",
                minWidth: "220px",
                padding: "12px",
                borderRadius: "8px",
                border: "1px solid #354154",
                background: "#151b27",
                color: "#ffffff"
              }}
            />

            <button type="submit">
              Search Records
            </button>

            <button
              type="button"
              onClick={() => {
                setSearchInput("");
                setAppliedSearch("");
                setCurrentPage(1);
              }}
            >
              Clear Search
            </button>
          </form>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "12px",
              flexWrap: "wrap",
              marginBottom: "15px"
            }}
          >
            <p>
              Total matching records:{" "}
              <strong>{totalRecords.toLocaleString()}</strong>
            </p>

            <label>
              Records per page:{" "}
              <select
                value={pageSize}
                onChange={(event) => {
                  setPageSize(Number(event.target.value));
                  setCurrentPage(1);
                }}
                className="season-filter"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </label>
          </div>

          {recordsLoading && (
            <p style={{ padding: "15px" }}>Loading rental records...</p>
          )}

          {recordsError && (
            <p className="error">{recordsError}</p>
          )}

          {!recordsLoading && !recordsError && (
            <>
              <div style={{ overflowX: "auto", width: "100%" }}>
                <table
                  style={{
                    width: "100%",
                    minWidth: "850px",
                    borderCollapse: "collapse",
                    textAlign: "left"
                  }}
                >
                  <thead>
                    <tr>
                      {tableHeaders.map((header) => (
                        <th
                          key={header.key}
                          onClick={() => handleSort(header.key)}
                          style={{
                            padding: "14px 12px",
                            borderBottom: "1px solid #354154",
                            color: "#f1f5f9",
                            cursor: "pointer",
                            whiteSpace: "nowrap"
                          }}
                        >
                          {header.label}{" "}
                          {sortBy === header.key
                            ? sortOrder === "asc"
                              ? "▲"
                              : "▼"
                            : "↕"}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {rentalRecords.map((record, index) => (
                      <tr key={`${record.datetime}-${index}`}>
                        <td style={tableCellStyle}>{record.datetime}</td>
                        <td style={tableCellStyle}>{seasonName(record.season)}</td>
                        <td style={tableCellStyle}>{weatherName(record.weather)}</td>
                        <td style={tableCellStyle}>{record.temp}</td>
                        <td style={tableCellStyle}>{record.humidity}</td>
                        <td style={tableCellStyle}>{record.windspeed}</td>
                        <td style={tableCellStyle}>{record.hour}:00</td>
                        <td style={tableCellStyle}>
                          <strong>{record.count}</strong>
                        </td>
                      </tr>
                    ))}

                    {rentalRecords.length === 0 && (
                      <tr>
                        <td
                          colSpan={tableHeaders.length}
                          style={{
                            padding: "25px",
                            textAlign: "center"
                          }}
                        >
                          No rental records found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "12px",
                  flexWrap: "wrap",
                  marginTop: "20px"
                }}
              >
                <p>
                  Page {currentPage} of {totalPages}
                </p>

                <div style={{ display: "flex", gap: "10px" }}>
                  <button
                    disabled={currentPage <= 1}
                    onClick={() =>
                      setCurrentPage((previous) => previous - 1)
                    }
                  >
                    Previous
                  </button>

                  <button
                    disabled={currentPage >= totalPages}
                    onClick={() =>
                      setCurrentPage((previous) => previous + 1)
                    }
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </section>

        <section className="panel" id="prediction">
          <div className="panel-heading">
            <div>
              <h2>Bike Rental Prediction</h2>
              <p>
                Estimate bicycle demand using our trained Linear Regression model.
              </p>
            </div>
          </div>

          <form
            className="prediction-form"
            onSubmit={(event) => {
              event.preventDefault();

              if (!predicting) {
                handlePrediction();
              }
            }}
          >

            <label>
              Season
              <select
                name="season"
                value={predictionInputs.season}
                onChange={handleInputChange}
              >
                <option value={1}>Spring</option>
                <option value={2}>Summer</option>
                <option value={3}>Fall</option>
                <option value={4}>Winter</option>
              </select>
            </label>

            <label>
              Weather
              <select
                name="weather"
                value={predictionInputs.weather}
                onChange={handleInputChange}
              >
                <option value={1}>Clear</option>
                <option value={2}>Mist / Cloudy</option>
                <option value={3}>Light Rain / Snow</option>
                <option value={4}>Heavy Rain / Snow</option>
              </select>
            </label>

            <label>
              Temperature (°C)
              <input
                type="text"
                inputMode="decimal"
                name="temp"
                value={predictionInputs.temp}
                onChange={handleInputChange}
                onBlur={handleNumericBlur}
                placeholder="Enter temperature (0 to 41)"
              />

              <small style={{ color: "#a6b2c3", display: "block", marginTop: "5px" }}>
                Valid prediction range: 0°C to 41°C
              </small>
            </label>

            <label>
              Feeling Temperature (°C)
              <input
                type="text"
                inputMode="decimal"
                name="atemp"
                value={predictionInputs.atemp}
                onChange={handleInputChange}
                onBlur={handleNumericBlur}
                placeholder="Enter feeling temperature"
              />
            </label>

            <label>
              Humidity (%)
              <input
                type="number"
                name="humidity"
                min="0"
                max="100"
                value={predictionInputs.humidity}
                onChange={handleInputChange}
                onBlur={handleNumericBlur}
              />
            </label>

            <label>
              Windspeed
              <input
                type="number"
                name="windspeed"
                min="0"
                value={predictionInputs.windspeed}
                onChange={handleInputChange}
                onBlur={handleNumericBlur}
              />
            </label>

            <label>
              Month
              <select
                name="month"
                value={predictionInputs.month}
                onChange={handleInputChange}
              >
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {i + 1}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Hour
              <select
                name="hour"
                value={predictionInputs.hour}
                onChange={handleInputChange}
              >
                {Array.from({ length: 24 }, (_, i) => (
                  <option key={i} value={i}>
                    {i}:00
                  </option>
                ))}
              </select>
            </label>

            <label>
              Holiday
              <select
                name="holiday"
                value={predictionInputs.holiday}
                onChange={handleInputChange}
              >
                <option value={0}>No</option>
                <option value={1}>Yes</option>
              </select>
            </label>

            <label>
              Year
              <select
                name="year"
                value={predictionInputs.year}
                onChange={handleInputChange}
              >
                <option value={2011}>2011</option>
                <option value={2012}>2012</option>
              </select>
            </label>

            <label>
              Weekday
              <select
                name="weekday"
                value={predictionInputs.weekday}
                onChange={handleInputChange}
              >
                <option value={0}>Sunday</option>
                <option value={1}>Monday</option>
                <option value={2}>Tuesday</option>
                <option value={3}>Wednesday</option>
                <option value={4}>Thursday</option>
                <option value={5}>Friday</option>
                <option value={6}>Saturday</option>
              </select>
            </label>

            <button type="submit" disabled={predicting}>
              {predicting ? "Calculating..." : "Generate Demand Prediction"}
            </button>

          </form>

          {prediction !== null && (
            <div className="prediction-result">
              <h3>Predicted Bicycle Rentals</h3>
              <h2>{prediction}</h2>
              <p>Estimated rentals for your selected conditions.</p>
            </div>
          )}

          {predictionError && (
            <p className="error" style={{ marginTop: "15px" }}>
              {predictionError}
            </p>
          )}
        </section>

        <section className="panel" id="assistant">
          <div className="panel-heading">
            <div>
              <h2>CampusCycle AI Assistant</h2>
              <p>
                Ask questions about bicycle-sharing infrastructure,
                mobility planning and cycling research.
              </p>
            </div>
          </div>

          <div className="assistant-input">
            <textarea
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();

                  if (!asking) {
                    handleAsk();
                  }
                }
              }}
              placeholder="Ask something about bicycle sharing or cycling infrastructure..."
              rows={4}
            />

            <button
              onClick={handleAsk}
              disabled={asking}
            >
              {asking ? "Thinking..." : "Ask AI Assistant"}
            </button>
          </div>

          {assistantError && (
            <p className="error">{assistantError}</p>
          )}

          {answer && (
            <div className="assistant-answer">
              <h3>AI Assistant Response</h3>

              <div
                className="assistant-markdown"
                style={{
                  marginTop: "16px",
                  overflowWrap: "anywhere"
                }}
              >
                {renderMarkdown(answer)}
              </div>
            </div>
          )}
        </section>

        <footer>
          CampusCycle — Smart Bicycle Demand Intelligence System
        </footer>

      </main>
    </div>
  );
}

export default App;
