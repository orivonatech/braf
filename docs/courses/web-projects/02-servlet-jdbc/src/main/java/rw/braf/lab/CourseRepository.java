package rw.braf.lab;
import java.sql.*;
import java.util.Optional;
public final class CourseRepository {
    public Optional<String> find(String code) throws SQLException {
        try (Connection c=DriverManager.getConnection("jdbc:h2:mem:"); Statement schema=c.createStatement()) {
            schema.execute("CREATE TABLE courses(code VARCHAR(20) PRIMARY KEY, title VARCHAR(100))");
            schema.execute("INSERT INTO courses VALUES ('WEB','Web Development'),('PHOTO','Photography')");
            try (PreparedStatement ps=c.prepareStatement("SELECT title FROM courses WHERE code=?")) {
                ps.setString(1,code);
                try(ResultSet rows=ps.executeQuery()) {return rows.next()?Optional.of(rows.getString(1)):Optional.empty();}
            }
        }
    }
}
