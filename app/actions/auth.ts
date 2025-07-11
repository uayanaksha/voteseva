"use server"

import { dbQueries, getDatabase } from "@/lib/database"
import { hashPassword, verifyPassword } from "@/lib/auth"

export async function checkUserExists(epic: string) {
  try {
    const user =  dbQueries.findAdminByEpic(epic.toUpperCase()) || dbQueries.findUserByEpic(epic.toUpperCase()) 
    return {
      exists: !!user,
      error: null,
      verificationStatus: user?.verification_status,
    }
  } catch (error) {
    console.error("Error checking user:", error)
    return { exists: false, error: "Database error" }
  }
}

export async function loginUser(epic: string, mpin: string) {
  try {
    // First check if it's an admin
    const adminData = dbQueries.findAdminByEpic(epic.toUpperCase())
    console.log('checking for admin login: ', adminData)

    if (adminData) {
      const isValidPin = await verifyPassword(mpin, adminData.hashedpin)
      if (isValidPin) {
        return {
          success: true,
          user: {
            epic: adminData.epic,
            name: "Administrator",
            role: "admin" as const,
          },
        }
      }
    }

    // If not admin, check voter table
    const voterData = dbQueries.findUserByEpic(epic.toUpperCase())

    if (!voterData) {
      return { success: false, error: "User not found" }
    }

    const isValidPin = await verifyPassword(mpin, voterData.hashedpin)

    if (!isValidPin) {
      return { success: false, error: "Invalid MPIN" }
    }

    return {
      success: true,
      user: {
        epic: voterData.epic,
        name: `${voterData.fname} ${voterData.lname}`,
        role: "voter" as const,
        verificationStatus: voterData.verification_status,
      },
    }
  } catch (error) {
    console.error("Login error:", error)
    return { success: false, error: "Login failed" }
  }
}

export async function registerUser(userData: {
  epic: string
  firstName: string
  middleName?: string
  lastName: string
  phone: string
  dob: string
  email?: string
  mpin: string
  acName: string
  acNumber: string
}) {
  try {
    // Check if user already exists
    const { exists } = await checkUserExists(userData.epic)
    if (exists) {
      return { success: false, error: "User already exists" }
    }

    // Check if phone number already exists
    const db = getDatabase()
    const phoneCheck = db.prepare("SELECT phnumber FROM voter WHERE phnumber = ?").get(userData.phone)

    if (phoneCheck) {
      return { success: false, error: "Phone number already registered" }
    }

    // Hash the MPIN
    const hashedPin = await hashPassword(userData.mpin)

    // Insert new user
    const userDataWithHash = {
      ...userData,
      hashedpin: hashedPin,
    }

    dbQueries.createUser(userDataWithHash)

    return { success: true }
  } catch (error) {
    console.error("Registration error:", error)
    return { success: false, error: "Registration failed" }
  }
}
