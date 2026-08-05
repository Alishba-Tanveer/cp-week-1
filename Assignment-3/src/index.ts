import { ApiUser, ApiPost, ApiTodo, UserReport, SummaryStats } from "./types.js";
import { groupBy, parseIntArg } from "./utils.js";

const BASE_URL = "https://jsonplaceholder.typicode.com";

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

async function fetchData(): Promise<{ users: ApiUser[]; posts: ApiPost[]; todos: ApiTodo[] }> {
  try {
    const endpoints = ["/users", "/posts", "/todos"];

    const responses = await Promise.all(
      endpoints.map((endpoint) => fetch(`${BASE_URL}${endpoint}`))
    );

    const failed = responses.find((res) => !res.ok);
    if (failed) {
      throw new Error(`HTTP Error! Status: ${failed.status}`);
    }

    const [rawUsers, posts, todos] = (await Promise.all(
      responses.map((res) => res.json())
    )) as [ApiUser[], ApiPost[], ApiTodo[]];

    const users: ApiUser[] = rawUsers.map((user, index) => {
      const pk = PAKISTANI_USERS[index] ?? {
        name: `User ${user.id}`,
        email: `user${user.id}@example.pk`,
        city: "Lahore",
      };
      return {
        ...user,
        name: pk.name,
        email: pk.email,
        address: { ...user.address, city: pk.city },
      };
    });

    return { users, posts, todos };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Error fetching data: ${message}`);
    process.exit(1);
  }
}

function buildReports(users: ApiUser[], posts: ApiPost[], todos: ApiTodo[]): UserReport[] {
  const postsGrouped = groupBy(posts, (p) => String(p.userId));
  const todosGrouped = groupBy(todos, (t) => String(t.userId));

  return users.map((user) => {
    const userKey = String(user.id);
    const userPosts = postsGrouped[userKey] ?? [];
    const userTodos = todosGrouped[userKey] ?? [];

    const completedTodos = userTodos.reduce((acc, t) => acc + (t.completed ? 1 : 0), 0);
    const openTodos = userTodos.length - completedTodos;

    console.assert(
      completedTodos + openTodos === 20,
      `${user.name} todo count mismatch`
    );

    return {
      name: user.name,
      email: user.email,
      city: user.address.city,
      postCount: userPosts.length,
      completedTodos,
      openTodos,
      totalTodos: userTodos.length,
    };
  });
}

function sortReports(reports: UserReport[]): UserReport[] {
  return [...reports].sort(
    (a, b) => b.postCount - a.postCount || a.name.localeCompare(b.name)
  );
}

function computeSummary(reports: UserReport[]): SummaryStats {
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

function printAlignedTable(reports: UserReport[]): void {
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

async function main(): Promise<void> {
  const minPosts = parseIntArg(process.argv, "min-posts", 0);

  const { users, posts, todos } = await fetchData();
  const allReports = buildReports(users, posts, todos);

  // Apply --min-posts filter
  const filteredReports = allReports.filter((r) => r.postCount >= minPosts);

  const sortedReports = sortReports(filteredReports);
  const summary = computeSummary(sortedReports);

  printAlignedTable(sortedReports);

  console.log("\n=== SUMMARY STATISTICS ===");
  console.log(`Total Users          : ${summary.totalUsers}`);
  console.log(`Total Posts          : ${summary.totalPosts}`);
  console.log(`Average Posts / User : ${summary.avgPostsPerUser}`);
  console.log(`Top Todo Completer   : ${summary.topTodoUser} (${summary.mostCompletedTodos} completed)\n`);
}

main();