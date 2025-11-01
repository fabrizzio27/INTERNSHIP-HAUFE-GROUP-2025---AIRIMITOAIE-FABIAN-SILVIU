import java.util.*;

public class UserManager {
    private String password = "admin123";  // Hardcoded password
    private List<String> users = new ArrayList<>();
    
    public void addUser(String name) {
        System.out.println("Adding user: " + name);  
        users.add(name);
    }
    
    public String getUser(int index) {
        try {
            return users.get(index);
        } catch (Exception e) {  
            return null;
        }
       
    }
    
    public boolean validateUser(String username) {
        if (username == null) {  
            return false;
        }
        return users.contains(username);
    }
    
    public void processData(String[] data) {
        
        for (int i = 0; i < data.length; i++) {
            for (int j = i + 1; j < data.length; j++) {
                if (data[i].equals(data[j])) {
                    System.out.println("Duplicate found");
                }
            }
        }
    }
    
    public static void main(String[] args) {
        UserManager manager = new UserManager();
        manager.addUser("John");
        System.out.println(manager.getUser(0));
    }
}

