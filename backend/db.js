const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'codemaster',
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10
});

async function init() {
  try {
    await pool.query(`CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100),
      email VARCHAR(100) UNIQUE,
      password VARCHAR(255)
    )`);
    console.log("Table users prête");

    await pool.query(`CREATE TABLE IF NOT EXISTS courses (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255),
      description TEXT,
      category VARCHAR(100),
      level VARCHAR(50) DEFAULT 'Débutant',
      type VARCHAR(50) DEFAULT 'Vidéo'
    )`);
    console.log("Table courses prête");

    await pool.query(`CREATE TABLE IF NOT EXISTS chapters (
      id INT AUTO_INCREMENT PRIMARY KEY,
      course_id INT,
      title VARCHAR(255),
      content TEXT,
      position INT DEFAULT 0
    )`);
    console.log("Table chapters prête");

    const [rows] = await pool.query(`SELECT COUNT(*) as total FROM courses`);
    if (rows[0].total === 0) {
      await pool.query(`INSERT INTO courses (title, description, category, level, type) VALUES
        ('HTML - Les bases', 'Apprends à structurer une page web', 'HTML', 'Débutant', 'Vidéo'),
        ('CSS - Le style', 'Mets en forme tes pages web', 'CSS', 'Débutant', 'Vidéo'),
        ('JavaScript - Les bases', 'Rends tes pages interactives', 'JavaScript', 'Débutant', 'Vidéo'),
        ('Python - Les bases', 'Apprends le langage le plus populaire', 'Python', 'Débutant', 'Vidéo'),
        ('PHP - Les bases', 'Crée des sites dynamiques', 'PHP', 'Débutant', 'Vidéo'),
        ('SQL / MySQL', 'Apprends les bases de données', 'SQL', 'Débutant', 'Vidéo'),
        ('Node.js', 'Crée ton premier serveur', 'Node', 'Intermédiaire', 'Vidéo'),
        ('React', 'Crée des interfaces modernes', 'React', 'Intermédiaire', 'Vidéo'),
        ('Algorithmique', 'Apprends à réfléchir comme un développeur', 'Algo', 'Débutant', 'Vidéo'),
        ('Langage C', 'Comprends les bases de la programmation', 'Langage C', 'Débutant', 'Vidéo')
      `);
      console.log("Cours ajoutés");
    }
  } catch (err) {
    console.error("Erreur init DB:", err.message);
  }
}
init();

module.exports = pool;