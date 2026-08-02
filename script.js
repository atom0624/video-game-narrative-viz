// ---------- PARAMETERS (state variables) ----------
let currentScene = 1;
let selectedPlatform = null;
let selectedGenre = null;

const svg = d3.select("#chart");
const margin = { top: 90, right: 60, bottom: 130, left: 200 };
const width = +svg.attr("width") - margin.left - margin.right;
const height = +svg.attr("height") - margin.top - margin.bottom;

let data; // will hold the loaded CSV

// ---------- LOAD DATA ----------
d3.csv("data/vgsales.csv").then(rawData => {
  data = rawData;
  drawScene1();
});

// ---------- SCENE 1: Platforms overview ----------
function drawScene1() {
  currentScene = 1;
  svg.html("");
  d3.select("#breadcrumb").text("All Platforms");
  d3.select("#back-btn").style("display", "none");

  const g = svg.append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  // --- Aggregate: total global sales per platform ---
  const platformTotals = d3.rollups(
    data,
    v => d3.sum(v, d => +d.Global_Sales),
    d => d.Platform
  )
    .map(([platform, sales]) => ({ platform, sales }))
    .sort((a, b) => d3.descending(a.sales, b.sales))
    .slice(0, 10); // top 10 platforms, keeps the chart readable

  // --- Scales ---
  const x = d3.scaleBand()
    .domain(platformTotals.map(d => d.platform))
    .range([0, width])
    .padding(0.2);

  const y = d3.scaleLinear()
    .domain([0, d3.max(platformTotals, d => d.sales)])
    .nice()
    .range([height, 0]);

  // --- Axes ---
  g.append("g")
    .attr("class", "axis")
    .attr("transform", `translate(0,${height})`)
    .call(d3.axisBottom(x));

  g.append("g")
    .attr("class", "axis")
    .call(d3.axisLeft(y).ticks(6).tickFormat(d => `${d}M`));

  // X-axis label
  g.append("text")
    .attr("class", "axis-title")
    .attr("x", width / 2)
    .attr("y", height + 70)  // below the rotated tick labels
    .attr("text-anchor", "middle")
    .text("Platform"); // change per scene, see below

  // Y-axis label
  g.append("text")
    .attr("class", "axis-title")
    .attr("transform", "rotate(-90)")
    .attr("x", -height / 2)
    .attr("y", -60)  // to the left of the tick numbers
    .attr("text-anchor", "middle")
    .text("Global Sales (Millions)");

  // --- Bars (with the trigger) ---
  g.selectAll(".bar")
    .data(platformTotals)
    .join("rect")
    .attr("class", "bar")
    .attr("x", d => x(d.platform))
    .attr("y", d => y(d.sales))
    .attr("width", x.bandwidth())
    .attr("height", d => height - y(d.sales))
    .on("click", (event, d) => {
      selectedPlatform = d.platform;
      drawScene2();
    });

  // --- Annotation on the top platform ---
  const top = platformTotals[0];
  g.append("text")
    .attr("class", "annotation-text")
    .attr("x", 0)
    .attr("y", -55)
    .text(`${top.platform} leads all platforms`);

  g.append("text")
    .attr("class", "annotation-desc")
    .attr("x", 0)
    .attr("y", -32)
    .text(`${top.sales.toFixed(0)}M in total global sales — nearly 30% more than the next platform.`);
}


// ---------- SCENE 2: Genre breakdown for selected platform ----------
function drawScene2() {
  currentScene = 2;
  svg.html("");
  d3.select("#breadcrumb").text(`All Platforms > ${selectedPlatform}`);
  d3.select("#back-btn").style("display", "inline-block");

  const g = svg.append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  // --- Filter to selected platform, aggregate by genre ---
  const filtered = data.filter(d => d.Platform === selectedPlatform);

  const genreTotals = d3.rollups(
    filtered,
    v => d3.sum(v, d => +d.Global_Sales),
    d => d.Genre
  )
    .map(([genre, sales]) => ({ genre, sales }))
    .sort((a, b) => d3.descending(a.sales, b.sales));

  const x = d3.scaleBand()
    .domain(genreTotals.map(d => d.genre))
    .range([0, width])
    .padding(0.2);

  const y = d3.scaleLinear()
    .domain([0, d3.max(genreTotals, d => d.sales)])
    .nice()
    .range([height, 0]);

  g.append("g")
    .attr("class", "axis")
    .attr("transform", `translate(0,${height})`)
    .call(d3.axisBottom(x))
    .selectAll("text")
    .attr("transform", "rotate(-30)")
    .style("text-anchor", "end");

  g.append("g")
    .attr("class", "axis")
    .call(d3.axisLeft(y).ticks(6).tickFormat(d => `${d}M`));

  // X-axis label
  g.append("text")
    .attr("class", "axis-title")
    .attr("x", width / 2)
    .attr("y", height + 70)  // below the rotated tick labels
    .attr("text-anchor", "middle")
    .text("Genre"); // change per scene, see below

  // Y-axis label
  g.append("text")
    .attr("class", "axis-title")
    .attr("transform", "rotate(-90)")
    .attr("x", -height / 2)
    .attr("y", -60)  // to the left of the tick numbers
    .attr("text-anchor", "middle")
    .text("Global Sales (Millions)");

  g.selectAll(".bar")
    .data(genreTotals)
    .join("rect")
    .attr("class", "bar")
    .attr("x", d => x(d.genre))
    .attr("y", d => y(d.sales))
    .attr("width", x.bandwidth())
    .attr("height", d => height - y(d.sales))
    .on("click", (event, d) => {
      selectedGenre = d.genre;
      drawScene3();
    });

  const top = genreTotals[0];
  g.append("text")
    .attr("class", "annotation-text")
    .attr("x", 0)
    .attr("y", -55)
    .text(`${top.genre} dominates ${selectedPlatform}`);

  g.append("text")
    .attr("class", "annotation-desc")
    .attr("x", 0)
    .attr("y", -32)
    .text(`${top.genre} titles account for the largest share of ${selectedPlatform}'s total sales.`);
}

// ---------- SCENE 3: Title-level detail ----------
function drawScene3() {
  currentScene = 3;
  svg.html("");
  d3.select("#breadcrumb").text(`All Platforms > ${selectedPlatform} > ${selectedGenre}`);
  d3.select("#back-btn").style("display", "inline-block");

  const g = svg.append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  // --- Filter to platform + genre, take top 10 titles by sales ---
  const filtered = data
    .filter(d => d.Platform === selectedPlatform && d.Genre === selectedGenre)
    .sort((a, b) => d3.descending(+a.Global_Sales, +b.Global_Sales))
    .slice(0, 10);

  const x = d3.scaleBand()
    .domain(filtered.map(d => d.Name))
    .range([0, width])
    .padding(0.2);

  const y = d3.scaleLinear()
    .domain([0, d3.max(filtered, d => +d.Global_Sales)])
    .nice()
    .range([height, 0]);

  g.append("g")
    .attr("class", "axis")
    .attr("transform", `translate(0,${height})`)
    .call(d3.axisBottom(x))
    .selectAll("text")
    .attr("transform", "rotate(-30)")
    .style("text-anchor", "end")
    .style("font-size", "11px");

  g.append("g")
    .attr("class", "axis")
    .call(d3.axisLeft(y).ticks(6).tickFormat(d => `${d}M`));

  // X-axis label
  g.append("text")
    .attr("class", "axis-title")
    .attr("x", width / 2)
    .attr("y", height + 90)  // below the rotated tick labels
    .attr("text-anchor", "middle")
    .text("Game Title"); // change per scene, see below

  // Y-axis label
  g.append("text")
    .attr("class", "axis-title")
    .attr("transform", "rotate(-90)")
    .attr("x", -height / 2)
    .attr("y", -60)  // to the left of the tick numbers
    .attr("text-anchor", "middle")
    .text("Global Sales (Millions)");

  // --- Tooltip div (created once, reused) ---
  let tooltip = d3.select("#tooltip");
  if (tooltip.empty()) {
    tooltip = d3.select("body").append("div")
      .attr("id", "tooltip")
      .style("position", "absolute")
      .style("background", "white")
      .style("border", "1px solid #ccc")
      .style("border-radius", "4px")
      .style("padding", "6px 10px")
      .style("font-size", "12px")
      .style("pointer-events", "none")
      .style("opacity", 0);
  }

  g.selectAll(".bar")
    .data(filtered)
    .join("rect")
    .attr("class", "bar")
    .attr("x", d => x(d.Name))
    .attr("y", d => y(+d.Global_Sales))
    .attr("width", x.bandwidth())
    .attr("height", d => height - y(+d.Global_Sales))
    .on("mouseover", (event, d) => {
      tooltip.style("opacity", 1)
        .html(`<strong>${d.Name}</strong><br>Year: ${d.Year}<br>Sales: ${d.Global_Sales}M`);
    })
    .on("mousemove", (event) => {
      tooltip
        .style("left", (event.pageX + 12) + "px")
        .style("top", (event.pageY - 20) + "px");
    })
    .on("mouseout", () => {
      tooltip.style("opacity", 0);
    });

  // --- Annotation on the top title ---
  const top = filtered[0];
  g.append("text")
    .attr("class", "annotation-text")
    .attr("x", 0)
    .attr("y", -55)
    .text(`${top.Name} is the best-selling ${selectedGenre} title on ${selectedPlatform}`);

  g.append("text")
    .attr("class", "annotation-desc")
    .attr("x", 0)
    .attr("y", -32)
    .text(`${(+top.Global_Sales).toFixed(2)}M in global sales.`);
}

// ---------- TRIGGER: back button ----------
d3.select("#back-btn").on("click", () => {
  if (currentScene === 3) drawScene2();
  else if (currentScene === 2) drawScene1();
});