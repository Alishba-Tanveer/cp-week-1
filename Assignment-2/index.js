const BASE_URL = "https://jsonplaceholder.typicode.com";

// List of Pakistani names and cities to map onto the 10 fetched users
const PAKISTANI_USERS = [
  { name: "Zainab Ahmed", email: "zainab@example.pk", city: "Lahore" },
  { name: "Hamza Khan", email: "hamza@example.pk", city: "Karachi" },
  { name: "Tariq Mahmood", email: "tariq@example.pk", city: "Islamabad" },
  { name: "Bilal Hassan", email: "bilal@example.pk", city: "Rawalpindi" },
  { name: "Ayesha Malik", email: "ayesha@example.pk", city: "Peshawar" },
  { name: "Sana Chaudhry", email: "sana@example.pk", city: "Faisalabad" },
  { name: "Faisal Shah", email: "faisal@example.pk", city: "Multan" },
  { name: "Usman Raza", email: "usman@example.pk", city: "Quetta" },
  { name: "Fatima Syed", email: "fatima@example.pk", city: "Sialkot" },
  { name: "Ali Iqbal", email: "ali@example.pk", city: "Gujranwala" },
];

// ==========================================
// 1. Concurrent API Fetching with Error Guard
// ==========================================
async function fetchData() {
  try {
    const endpoints = ["/users", "/posts", "/todos"];

    const responses = await Promise.all(
      endpoints.map((endpoint) => fetch(`${BASE_URL}${endpoint}`))
    );

    // Check if all responses are HTTP 2xx OK
    const failedResponse = responses.find((res) => !res.ok);
    if (failedResponse) {
      throw new Error(`HTTP Error! Status: ${failedResponse.status}`);
    }

    // Parse JSON concurrently
    const [rawUsers, posts, todos] = await Promise.all(
      responses.map((res) => res.json())
    );

    // Map Pakistani names, emails, and cities onto fetched users
    const users = rawUsers.map((user, index) => {
      const pkData = PAKISTANI_USERS[index] || {
        name: `User ${user.id}`,
        email: `user${user.id}@example.pk`,
        city: "Lahore",
      };
      return {
        ...user,
        name: pkData.name,
        email: pkData.email,
        address: { ...user.address, city: pkData.city },
      };
    });

    return { users, posts, todos };
  } catch (error) {
    console.error(`Error fetching data: ${error.message}`);
    process.exit(1); // Exit with code 1 on failure
  }
}

// ==========================================
// 2. Data Transformation & Joins
// ==========================================
function buildUserReports(users, posts, todos) {
  // Pass 1: Count posts per userId using reduce
  const postCountsMap = posts.reduce((acc, post) => {
    acc.set(post.userId, (acc.get(post.userId) ?? 0) + 1);
    return acc;
  }, new Map());

  // Pass 2: Count completed and open todos per userId using reduce
  const todoStatsMap = todos.reduce((acc, todo) => {
    const current = acc.get(todo.userId) ?? { completed: 0, open: 0 };
    if (todo.completed) {
      current.completed += 1;
    } else {
      current.open += 1;
    }
    acc.set(todo.userId, current);
    return acc;
  }, new Map());

  // Map users into final report shape
  return users.map((user) => {
    const userTodos = todoStatsMap.get(user.id) ?? { completed: 0, open: 0 };

    // Assertion check for Problem 6 criteria (completed + open === 20)
    console.assert(
      userTodos.completed + userTodos.open === 20,
      `${user.name} todo count mismatch`
    );

    return {
      name: user.name,
      email: user.email,
      city: user.address.city,
      postCount: postCountsMap.get(user.id) ?? 0,
      completedTodos: userTodos.completed,
      openTodos: userTodos.open,
      totalTodos: userTodos.completed + userTodos.open,
    };
  });
}

// ==========================================
// 3. Sorting (Multi-key Comparator)
// ==========================================
function sortReports(reports) {
  return [...reports].sort(
    (a, b) => b.postCount - a.postCount || a.name.localeCompare(b.name)
  );
}

// ==========================================
// 4. Summary Statistics (Reduce)
// ==========================================
function computeSummary(reports) {
  const stats = reports.reduce(
    (acc, user) => {
      acc.totalUsers += 1;
      acc.totalPosts += user.postCount;
      if (user.completedTodos > acc.mostCompletedTodos) {
        acc.mostCompletedTodos = user.completedTodos;
        acc.topTodoUser = user.name;
      }
      return acc;
    },
    { totalUsers: 0, totalPosts: 0, mostCompletedTodos: -1, topTodoUser: "" }
  );

  const avgPostsPerUser = (stats.totalPosts / (stats.totalUsers || 1)).toFixed(2);

  return { ...stats, avgPostsPerUser };
}

// ==========================================
// 5. Aligned CLI Table Output
// ==========================================
function printAlignedTable(reports) {
  const headers = {
    name: "NAME",
    email: "EMAIL",
    city: "CITY",
    postCount: "POSTS",
    completedTodos: "DONE TODO",
    openTodos: "OPEN TODO",
  };

  const colWidths = {
    name: Math.max(headers.name.length, ...reports.map((r) => r.name.length)),
    email: Math.max(headers.email.length, ...reports.map((r) => r.email.length)),
    city: Math.max(headers.city.length, ...reports.map((r) => r.city.length)),
    postCount: Math.max(headers.postCount.length, ...reports.map((r) => String(r.postCount).length)),
    completedTodos: Math.max(headers.completedTodos.length, ...reports.map((r) => String(r.completedTodos).length)),
    openTodos: Math.max(headers.openTodos.length, ...reports.map((r) => String(r.openTodos).length)),
  };

  const headerLine = [
    headers.name.padEnd(colWidths.name),
    headers.email.padEnd(colWidths.email),
    headers.city.padEnd(colWidths.city),
    headers.postCount.padStart(colWidths.postCount),
    headers.completedTodos.padStart(colWidths.completedTodos),
    headers.openTodos.padStart(colWidths.openTodos),
  ].join("  |  ");

  const divider = "-".repeat(headerLine.length);

  console.log("\n=== USER INSIGHTS REPORT ===");
  console.log(headerLine);
  console.log(divider);

  reports.forEach((r) => {
    const row = [
      r.name.padEnd(colWidths.name),
      r.email.padEnd(colWidths.email),
      r.city.padEnd(colWidths.city),
      String(r.postCount).padStart(colWidths.postCount),
      String(r.completedTodos).padStart(colWidths.completedTodos),
      String(r.openTodos).padStart(colWidths.openTodos),
    ].join("  |  ");
    console.log(row);
  });

  console.log(divider);
}

// ==========================================
// Main Execution Flow
// ==========================================
async function main() {
  const { users, posts, todos } = await fetchData();
  const rawReports = buildUserReports(users, posts, todos);
  const sortedReports = sortReports(rawReports);
  const summary = computeSummary(sortedReports);

  // Output Table
  printAlignedTable(sortedReports);

  // Output Summary Stats
  console.log("\n=== SUMMARY STATISTICS ===");
  console.log(`Total Users          : ${summary.totalUsers}`);
  console.log(`Total Posts          : ${summary.totalPosts}`);
  console.log(`Average Posts / User : ${summary.avgPostsPerUser}`);
  console.log(`Top Todo Completer   : ${summary.topTodoUser} (${summary.mostCompletedTodos} completed)\n`);
}

main();