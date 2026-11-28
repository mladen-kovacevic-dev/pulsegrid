import { RowDataPacket, ResultSetHeader } from "mysql2";
import { IUserRepository } from "../../../Domain/repositories/users/IUserRepository";
import { User } from "../../../Domain/models/User";
import { UserRole } from "../../../Domain/enums/UserRole";
import { DbManager } from "../../connection/DbConnectionPool";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";

export class UserRepository implements IUserRepository {
  public constructor(
    private readonly db: DbManager,
    private readonly logger: ILoggerService,
  ) { }

  private map(r: RowDataPacket): User {
    return new User(r.id, r.username, r.email, r.role as UserRole, r.passwordHash, r.isActive, r.fullName ?? null, r.avatar ?? null);
  }

  private readonly selectUsers = `
    SELECT
      id,
      username,
      email,
      role,
      password_hash AS passwordHash,
      is_active AS isActive,
      full_name AS fullName,
      avatar
    FROM users
  `;

  async create(user: User): Promise<User> {
    const res = await this.db.getWriteConnection();
    if (!res) return new User();
    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `INSERT INTO users (username, email, role, password_hash, full_name, avatar) VALUES (?, ?, ?, ?, ?, ?)`,
        [user.username, user.email, user.role, user.passwordHash, user.fullName ?? null, user.avatar ?? null]
      );
      if (result.insertId === 0) return new User();
      return new User(result.insertId, user.username, user.email, user.role, user.passwordHash, 1, user.fullName ?? null, user.avatar ?? null);
    } catch (err: unknown) {
      this.logger.error("UserRepository", "create failed", err);
      return new User();
    } finally { res.conn.release(); }
  }

  async findById(id: number): Promise<User> {
    const res = await this.db.getWriteConnection();
    if (!res) return new User();
    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(`${this.selectUsers} WHERE id = ?`, [id]);
      return rows.length > 0 ? this.map(rows[0]) : new User();
    } catch (err: unknown) {
      this.logger.error("UserRepository", "findById failed", err);
      return new User();
    } finally { res.conn.release(); }
  }

  async findByUsername(username: string): Promise<User> {
    const res = await this.db.getWriteConnection();
    if (!res) return new User();
    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(`${this.selectUsers} WHERE username = ?`, [username]);
      return rows.length > 0 ? this.map(rows[0]) : new User();
    } catch (err: unknown) {
      this.logger.error("UserRepository", "findByUsername failed", err);
      return new User();
    } finally { res.conn.release(); }
  }

  async findByEmail(email: string): Promise<User> {
    const res = await this.db.getWriteConnection();
    if (!res) return new User();
    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(`${this.selectUsers} WHERE email = ?`, [email]);
      return rows.length > 0 ? this.map(rows[0]) : new User();
    } catch (err: unknown) {
      this.logger.error("UserRepository", "findByEmail failed", err);
      return new User();
    } finally { res.conn.release(); }
  }

  async findAll(): Promise<User[]> {
    const res = await this.db.getWriteConnection();
    if (!res) return [];
    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(`${this.selectUsers} ORDER BY id ASC`);
      return rows.map((r) => this.map(r));
    } catch (err: unknown) {
      this.logger.error("UserRepository", "findAll failed", err);
      return [];
    } finally { res.conn.release(); }
  }

  async searchByUsername(query: string): Promise<User[]> {
    const res = await this.db.getWriteConnection();
    if (!res) return [];

    try {
      const term = `%${query.trim()}%`;

      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `${this.selectUsers}
        WHERE username LIKE ?
        AND is_active = 1
        ORDER BY username ASC
        LIMIT 10`,
        [term]
      );

      return rows.map((r) => this.map(r));
    } catch (err: unknown) {
      this.logger.error("UserRepository", "searchByUsername failed", err);
      return [];
    } finally {
      res.conn.release();
    }
  }

  async update(user: User): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;
    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `UPDATE users SET username = ?, email = ?, role = ?, is_active = ? WHERE id = ?`,
        [user.username, user.email, user.role, user.isActive, user.id]
      );
      return result.affectedRows > 0;
    } catch (err: unknown) {
      this.logger.error("UserRepository", "update failed", err);
      return false;
    } finally { res.conn.release(); }
  }

  async deactivate(id: number): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;
    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `UPDATE users SET is_active = 0 WHERE id = ?`, [id]
      );
      return result.affectedRows > 0;
    } catch (err: unknown) {
      this.logger.error("UserRepository", "deactivate failed", err);
      return false;
    } finally { res.conn.release(); }
  }

  async exists(id: number): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;
    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT COUNT(*) as cnt FROM users WHERE id = ?`, [id]
      );
      return (rows[0]?.cnt ?? 0) > 0;
    } catch (err: unknown) {
      this.logger.error("UserRepository", "exists failed", err);
      return false;
    } finally { res.conn.release(); }
  }
  
  async changeRole(id: number, role: string): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;
    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `UPDATE users SET role = ? WHERE id = ?`, [role, id]
      );
      return result.affectedRows > 0;
    } catch (err: unknown) {
      this.logger.error("UserRepository", "changeRole failed", err);
      return false;
    } finally { res.conn.release(); }
  }
  async updateProfile(id: number, username: string, email: string, fullName?: string | null, avatar?: string | null): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;
    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `UPDATE users SET username = ?, email = ?, full_name = ?, avatar = ? WHERE id = ?`,
        [username, email, fullName ?? null, avatar ?? null, id]
      );
      return result.affectedRows > 0;
    } catch (err: unknown) {
      this.logger.error("UserRepository", "updateProfile failed", err);
      return false;
    } finally { res.conn.release(); }
  }
}
