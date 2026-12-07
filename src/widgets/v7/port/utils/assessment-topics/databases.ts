/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { TopicPool } from './types';

export const DATABASES_POOL: TopicPool = {
  name: "Databases & SQL",
  mcqs: [
    {
      question: "Which SQL keyword is used to retrieve data from a database table?",
      correctOption: "SELECT",
      distractors: ["GET", "FETCH", "RETRIEVE"],
      explanation: "SELECT is the standard SQL statement used to query and return rows of data from one or more tables."
    },
    {
      question: "What is a Primary Key in a relational database table?",
      correctOption: "A field that uniquely identifies each record in a table",
      distractors: ["A field that stores passwords securely", "The very first column added to any table", "A key used to encrypt the whole database"],
      explanation: "A Primary Key must be unique for every record, so no two rows can share the same value."
    },
    {
      question: "In SQL, which clause is used to filter results based on a condition?",
      correctOption: "WHERE",
      distractors: ["FILTER", "IF", "HAVING"],
      explanation: "The WHERE clause restricts the rows returned by a query to only those matching the given condition."
    },
    {
      question: "What does a Foreign Key do in a relational database?",
      correctOption: "Links a record in one table to a matching Primary Key in another table",
      distractors: ["Encrypts sensitive data in a column", "Deletes duplicate records automatically", "Stores an external backup of the database"],
      explanation: "A Foreign Key creates a relationship between two tables by referencing another table's Primary Key."
    },
    {
      question: "Which SQL command is used to add a new row of data into a table?",
      correctOption: "INSERT INTO",
      distractors: ["ADD ROW", "CREATE RECORD", "APPEND"],
      explanation: "INSERT INTO adds a new record with the specified values into a table."
    },
    {
      question: "Why do relational databases split data across multiple linked tables instead of one large table?",
      correctOption: "To reduce data redundancy and keep the data consistent and organised",
      distractors: ["To make queries run more slowly on purpose", "Because a single table cannot store more than 10 rows", "To hide data from database administrators"],
      explanation: "Splitting data into related tables (normalisation) avoids storing the same information multiple times, reducing errors and wasted storage."
    }
  ],
  texts: [
    {
      question: "Explain what a Primary Key and a Foreign Key are, and how they are used together to link two database tables.",
      placeholder: "Explain primary keys, foreign keys, and how they link tables...",
      sampleAnswer: "A Primary Key uniquely identifies each record in a table. A Foreign Key is a field in one table that stores the Primary Key value from another table, creating a link between the two so related data can be looked up across tables."
    },
    {
      question: "Write an SQL query, and explain what it does, to select the 'name' and 'email' columns from a table called 'Students' where the 'yearGroup' is 10.",
      placeholder: "Write the SQL query and explain each part...",
      sampleAnswer: "SELECT name, email FROM Students WHERE yearGroup = 10; — this selects only the name and email columns, from the Students table, for rows where the yearGroup column equals 10."
    },
    {
      question: "Explain what database normalisation is and why it is important when designing a relational database.",
      placeholder: "Explain normalisation and why it matters...",
      sampleAnswer: "Normalisation is the process of organising data into separate related tables to reduce duplication and avoid inconsistencies. It's important because it saves storage space, makes updates easier (a value only needs changing in one place), and keeps the data more reliable."
    }
  ],
  dragDrops: [
    {
      instruction: "Sort these SQL keywords into what they are used for.",
      zones: ["Retrieving Data", "Changing Data"],
      zoneExplanations: {
        "Retrieving Data": "Keywords used to query and read existing records.",
        "Changing Data": "Keywords used to add, edit, or remove records."
      },
      items: [
        { text: "SELECT", correctZone: "Retrieving Data" },
        { text: "WHERE", correctZone: "Retrieving Data" },
        { text: "INSERT INTO", correctZone: "Changing Data" },
        { text: "DELETE FROM", correctZone: "Changing Data" }
      ]
    },
    {
      instruction: "Classify these terms as Primary Key concepts or Foreign Key concepts.",
      zones: ["Primary Key", "Foreign Key"],
      zoneExplanations: {
        "Primary Key": "Uniquely identifies a record within its own table.",
        "Foreign Key": "References a Primary Key in a different, related table."
      },
      items: [
        { text: "Must be unique for every row", correctZone: "Primary Key" },
        { text: "Cannot contain duplicate or blank values", correctZone: "Primary Key" },
        { text: "Links to another table's Primary Key", correctZone: "Foreign Key" },
        { text: "Creates a relationship between two tables", correctZone: "Foreign Key" }
      ]
    }
  ],
  matchers: [
    {
      instruction: "Match each database term to its correct definition.",
      pairs: [
        { keyword: "Table", definition: "A structured set of data organised into rows and columns." },
        { keyword: "Record", definition: "A single row of data within a table." },
        { keyword: "Field", definition: "A single column, storing one type of data, within a table." },
        { keyword: "Query", definition: "A request to retrieve or manipulate data in a database." }
      ]
    },
    {
      instruction: "Match each SQL keyword to what it does.",
      pairs: [
        { keyword: "SELECT", definition: "Chooses which columns of data to retrieve." },
        { keyword: "FROM", definition: "Specifies which table the data comes from." },
        { keyword: "WHERE", definition: "Filters records based on a condition." },
        { keyword: "ORDER BY", definition: "Sorts the returned results by a chosen column." }
      ]
    }
  ]
};
