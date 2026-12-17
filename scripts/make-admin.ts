/**
 * Gives an existing account the admin role (or another role).
 *   npm run make-admin -- 901234567            → admin
 *   npm run make-admin -- 901234567 teacher
 */
import 'dotenv/config'
import postgres from 'postgres'
import { normalizePhone } from '../shared/utils/bank'

const [input, role = 'admin'] = process.argv.slice(2)
const phone = normalizePhone(input ?? '')
if (!phone || !['student', 'parent', 'teacher', 'admin'].includes(role)) {
  console.error('Usage: npm run make-admin -- <phone> [student|parent|teacher|admin]')
  process.exit(1)
}
const sql = postgres(process.env.DATABASE_URL!, { max: 1 })
const rows = await sql`update users set role = ${role} where phone = ${phone} returning id, name`
console.log(rows.length ? `${rows[0]!.name} (${phone}) is now ${role}.` : `No account with ${phone}. Sign up first.`)
await sql.end()
