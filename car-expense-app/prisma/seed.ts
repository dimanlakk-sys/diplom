import { spawnSync } from "node:child_process";
import bcrypt from "bcrypt";

type ExpenseRow = {
  id: string;
  type: "REPAIR" | "MAINTENANCE" | "INSURANCE" | "TAX" | "OTHER";
  date: string;
  amount: string;
  description: string;
  userId: string;
  carId: string;
};

type ReminderRow = {
  id: string;
  title: string;
  type: "MAINTENANCE" | "INSURANCE" | "TAX" | "OTHER";
  dueDate: string;
  isCompleted: boolean;
  notifyByEmail: boolean;
  userId: string;
  carId: string;
};

const userId = "user_demo_001";
const carOneId = "car_demo_001";
const carTwoId = "car_demo_002";

const expenses: ExpenseRow[] = [
  {
    id: "expense_demo_001",
    type: "MAINTENANCE",
    date: "2026-01-12T10:00:00.000Z",
    amount: "6200.00",
    description: "Oil and filter change",
    userId,
    carId: carOneId,
  },
  {
    id: "expense_demo_002",
    type: "INSURANCE",
    date: "2026-01-25T10:00:00.000Z",
    amount: "18500.00",
    description: "Annual insurance payment",
    userId,
    carId: carOneId,
  },
  {
    id: "expense_demo_003",
    type: "REPAIR",
    date: "2026-02-03T10:00:00.000Z",
    amount: "12400.00",
    description: "Brake pad replacement",
    userId,
    carId: carOneId,
  },
  {
    id: "expense_demo_004",
    type: "TAX",
    date: "2026-02-18T10:00:00.000Z",
    amount: "4500.00",
    description: "Transport tax",
    userId,
    carId: carOneId,
  },
  {
    id: "expense_demo_005",
    type: "OTHER",
    date: "2026-03-02T10:00:00.000Z",
    amount: "1800.00",
    description: "Car wash and interior cleaning",
    userId,
    carId: carOneId,
  },
  {
    id: "expense_demo_006",
    type: "MAINTENANCE",
    date: "2026-01-15T10:00:00.000Z",
    amount: "5400.00",
    description: "Planned maintenance service",
    userId,
    carId: carTwoId,
  },
  {
    id: "expense_demo_007",
    type: "REPAIR",
    date: "2026-02-09T10:00:00.000Z",
    amount: "8900.00",
    description: "Battery replacement",
    userId,
    carId: carTwoId,
  },
  {
    id: "expense_demo_008",
    type: "OTHER",
    date: "2026-02-22T10:00:00.000Z",
    amount: "2500.00",
    description: "Seasonal tire fitting",
    userId,
    carId: carTwoId,
  },
  {
    id: "expense_demo_009",
    type: "INSURANCE",
    date: "2026-03-10T10:00:00.000Z",
    amount: "17200.00",
    description: "Insurance extension",
    userId,
    carId: carTwoId,
  },
  {
    id: "expense_demo_010",
    type: "MAINTENANCE",
    date: "2026-03-27T10:00:00.000Z",
    amount: "3100.00",
    description: "Air filter and diagnostics",
    userId,
    carId: carTwoId,
  },
];

const reminders: ReminderRow[] = [
  {
    id: "reminder_demo_001",
    title: "Next maintenance",
    type: "MAINTENANCE",
    dueDate: "2026-05-10T09:00:00.000Z",
    isCompleted: false,
    notifyByEmail: true,
    userId,
    carId: carOneId,
  },
  {
    id: "reminder_demo_002",
    title: "Insurance renewal",
    type: "INSURANCE",
    dueDate: "2026-06-01T09:00:00.000Z",
    isCompleted: false,
    notifyByEmail: true,
    userId,
    carId: carOneId,
  },
  {
    id: "reminder_demo_003",
    title: "Transport tax payment",
    type: "TAX",
    dueDate: "2026-07-15T09:00:00.000Z",
    isCompleted: false,
    notifyByEmail: false,
    userId,
    carId: carTwoId,
  },
  {
    id: "reminder_demo_004",
    title: "Buy new wiper blades",
    type: "OTHER",
    dueDate: "2026-05-22T09:00:00.000Z",
    isCompleted: true,
    notifyByEmail: false,
    userId,
    carId: carTwoId,
  },
];

function sqlString(value: string) {
  return `'${value.replace(/'/g, "''")}'`;
}

function sqlBoolean(value: boolean) {
  return value ? "TRUE" : "FALSE";
}

async function main() {
  const hashedPassword = await bcrypt.hash("password123", 10);

  const expenseValues = expenses
    .map(
      (expense) =>
        `(${sqlString(expense.id)}, ${sqlString(expense.type)}, ${sqlString(
          expense.date,
        )}::timestamptz, ${expense.amount}, ${sqlString(
          expense.description,
        )}, NOW(), NOW(), ${sqlString(expense.userId)}, ${sqlString(expense.carId)})`,
    )
    .join(",\n");

  const reminderValues = reminders
    .map(
      (reminder) =>
        `(${sqlString(reminder.id)}, ${sqlString(reminder.title)}, ${sqlString(
          reminder.type,
        )}, ${sqlString(reminder.dueDate)}::timestamptz, ${sqlBoolean(
          reminder.isCompleted,
        )}, ${sqlBoolean(reminder.notifyByEmail)}, NOW(), NOW(), ${sqlString(
          reminder.userId,
        )}, ${sqlString(reminder.carId)})`,
    )
    .join(",\n");

  const sql = `
BEGIN;

TRUNCATE TABLE "Expense", "Reminder", "Car", "User" CASCADE;

INSERT INTO "User" ("id", "name", "email", "password", "createdAt", "updatedAt")
VALUES (
  ${sqlString(userId)},
  ${sqlString("Demo User")},
  ${sqlString("demo@example.com")},
  ${sqlString(hashedPassword)},
  NOW(),
  NOW()
);

INSERT INTO "Car" ("id", "brand", "model", "year", "vin", "plateNumber", "createdAt", "updatedAt", "userId")
VALUES
  (${sqlString(carOneId)}, ${sqlString("Toyota")}, ${sqlString("Corolla")}, 2018, ${sqlString("JTDBR32E520065432")}, ${sqlString("A123BC77")}, NOW(), NOW(), ${sqlString(userId)}),
  (${sqlString(carTwoId)}, ${sqlString("Hyundai")}, ${sqlString("Solaris")}, 2020, ${sqlString("Z94CB41AABR123456")}, ${sqlString("M456OP77")}, NOW(), NOW(), ${sqlString(userId)});

INSERT INTO "Expense" ("id", "type", "date", "amount", "description", "createdAt", "updatedAt", "userId", "carId")
VALUES
${expenseValues};

INSERT INTO "Reminder" ("id", "title", "type", "dueDate", "isCompleted", "notifyByEmail", "createdAt", "updatedAt", "userId", "carId")
VALUES
${reminderValues};

COMMIT;
`;

  const result = spawnSync(
    "docker",
    [
      "exec",
      "-i",
      "car_expense_postgres",
      "psql",
      "-v",
      "ON_ERROR_STOP=1",
      "-U",
      "postgres",
      "-d",
      "car_expense_db",
    ],
    {
      input: sql,
      encoding: "utf-8",
      stdio: ["pipe", "pipe", "pipe"],
    },
  );

  if (result.status !== 0) {
    console.error(result.stdout);
    console.error(result.stderr);
    throw new Error("Seed execution failed.");
  }

  console.log(result.stdout.trim());
  console.log("Seed completed successfully.");
}

main().catch((error) => {
  console.error("Seed failed:", error);
  process.exitCode = 1;
});
