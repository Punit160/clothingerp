import type { RegisterRecord } from "@/types/registers";

const first = ["Aarav", "Vivaan", "Aditya", "Vihaan", "Arjun", "Reyansh", "Krishna", "Ishaan", "Ananya", "Diya", "Myra", "Aadhya", "Anika", "Navya", "Kiara", "Meera", "Rohan", "Kabir", "Dev", "Harsh", "Nikhil", "Amit", "Suresh", "Ramesh", "Vikram", "Sanjay", "Pooja", "Kavita", "Sunita", "Rekha", "Lata", "Shreya", "Nisha", "Priya", "Deepa", "Kiran", "Farhan", "Tanvi", "Yash", "Isha"];
const last = ["Patil", "Joshi", "Shinde", "Naik", "Kamble", "Pawar", "Deshmukh", "Jadhav", "Chavan", "Bhosale", "Gupta", "Iyer", "Nair", "Reddy", "Khan", "Das", "Banerjee", "Chopra", "Mehra", "Rao"];
const branches = ["Kalbadevi HO", "Andheri Store", "Bhiwandi WH"];

const bands: { role: string; department: string; reportsTo: string; count: number }[] = [
  { role: "Accounts", department: "Accounts", reportsTo: "Asha More", count: 11 },
  { role: "Store manager", department: "Store", reportsTo: "Punit Sukhija", count: 8 },
  { role: "Cashier", department: "Store", reportsTo: "Neha Kulkarni", count: 46 },
  { role: "Purchase", department: "Purchase", reportsTo: "Imran Shaikh", count: 13 },
  { role: "Warehouse", department: "Warehouse", reportsTo: "Imran Shaikh", count: 16 },
];

function person(index: number, role: string, department: string, reportsTo: string): RegisterRecord {
  const serial = 101 + index;
  const name = `${first[index % first.length]} ${last[Math.floor(index / first.length) % last.length]}`;
  const code = `EMP-${String(serial).padStart(3, "0")}`;
  const number = `USR-${String(serial).padStart(5, "0")}`;
  const slug = name.toLowerCase().replace(/[^a-z]+/g, ".");
  return {
    id: `users_${serial}`,
    module: "users",
    number,
    date: "2026-04-01",
    status: "active",
    lines: [],
    values: {
      number,
      code,
      name,
      email: `${slug}@clothin.example`,
      phone: `98200 ${String(10000 + serial).slice(1)}`,
      role,
      department,
      branch: branches[index % branches.length],
      reportsTo,
      status: "active",
    },
  };
}

export function teamUsers() {
  const rows: RegisterRecord[] = [];
  let index = 0;
  for (const band of bands) {
    for (let count = 0; count < band.count; count += 1) {
      rows.push(person(index, band.role, band.department, band.reportsTo));
      index += 1;
    }
  }
  return rows;
}
