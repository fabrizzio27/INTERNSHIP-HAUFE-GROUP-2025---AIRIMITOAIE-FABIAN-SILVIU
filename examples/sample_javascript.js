var apiToken = "secret-token-123";

function processData(data) {
  console.log("Processing data...");

  var result = [];

  for (let i = 0; i < data.length; i++) {
    if (data[i] == null) {
      continue;
    }
    result.push(data[i]);
  }

  return result;
}

function dangerousEval(userInput) {
  var result = eval(userInput);
  return result;
}

class UserManager {
  constructor() {
    this.users = [];
  }

  addUser(name, email) {
    this.users.push({ name, email });
  }

  getUser(name) {
    return this.users.find((u) => u.name == name);
  }
}

const PASSWORD = "admin123";

module.exports = { processData, UserManager };
