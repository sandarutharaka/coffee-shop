import readline from "node:readline";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db";
import { User } from "@/models/User";
import { loadEnvFiles } from "@/scripts/load-env";

function askQuestion(rl: readline.Interface, promptText: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(promptText, (answer) => resolve(answer.trim()));
  });
}

function askPassword(promptText: string): Promise<string> {
  return new Promise((resolve) => {
    const stdin = process.stdin;
    const stdout = process.stdout;

    if (!stdin.isTTY) {
      const rl = readline.createInterface({ input: stdin, output: stdout });
      rl.question(promptText, (answer) => {
        rl.close();
        resolve(answer.trim());
      });
      return;
    }

    stdout.write(promptText);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");

    let password = "";
    const onData = (char: string) => {
      if (char === "\r" || char === "\n" || char === "\u0004") {
        stdin.setRawMode(false);
        stdin.pause();
        stdin.removeListener("data", onData);
        stdout.write("\n");
        resolve(password);
        return;
      }

      if (char === "\u0003") {
        stdin.setRawMode(false);
        stdout.write("\n");
        process.exit(1);
      }

      if (char === "\u007f" || char === "\b") {
        if (password.length > 0) {
          password = password.slice(0, -1);
        }
        return;
      }

      password += char;
    };

    stdin.on("data", onData);
  });
}

async function provisionAdmin() {
  loadEnvFiles();
  await connectToDatabase();

  let name = process.env.ADMIN_NAME?.trim() ?? "";
  let email = process.env.ADMIN_EMAIL?.trim().toLowerCase() ?? "";
  let password = process.env.ADMIN_PASSWORD ?? "";

  if (!name || !email || !password) {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    try {
      if (!name) {
        name = await askQuestion(rl, "Admin full name: ");
      }
      if (!email) {
        email = (await askQuestion(rl, "Admin email: ")).toLowerCase();
      }
    } finally {
      rl.close();
    }

    if (!password) {
      password = await askPassword("Admin password (min 8 chars, upper+lower+number): ");
    }
  }

  if (name.length < 2) {
    throw new Error("Admin name must be at least 2 characters.");
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Please provide a valid admin email address.");
  }

  if (
    password.length < 8 ||
    !/[A-Z]/.test(password) ||
    !/[a-z]/.test(password) ||
    !/\d/.test(password)
  ) {
    throw new Error(
      "Admin password must be at least 8 characters and include uppercase, lowercase, and a number."
    );
  }

  const existing = await User.findOne({ email });
  if (existing) {
    if (existing.role === "admin") {
      console.log(`Admin account already exists for ${email}. No changes made.`);
      return;
    }

    throw new Error(
      `An account with email ${email} already exists with role "${existing.role}". Existing non-admin records are not promoted automatically.`
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await User.create({
    name,
    email,
    passwordHash,
    role: "admin",
  });

  console.log(`Initial admin account created successfully for ${email}.`);
}

provisionAdmin()
  .catch((error) => {
    console.error(
      "Admin provisioning failed:",
      error instanceof Error ? error.message : "Unknown error"
    );
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
