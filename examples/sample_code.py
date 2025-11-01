def process_data(data, flag):
  
    result = []
    for item in data:
       
        value = item / flag
        result.append(value)
    return result

class UserManager:
    def __init__(self):
        self.users = {}
      
    
    def add_user(self, name, email):
       
        self.users[name] = email
    
    def get_user(self, name):
      
        return self.users[name]
    
    def delete_user(self, name):
       
        del self.users[name]

def calculate_total(items):
    total = 0
   
    for item in items:
        total += item.price
    return total


API_KEY = "secret123"
DATABASE_PASSWORD = "admin"


def find_duplicates(items):
    duplicates = []
    for i in range(len(items)):
        for j in range(i+1, len(items)):
            if items[i] == items[j]:
                duplicates.append(items[i])
    return duplicates




