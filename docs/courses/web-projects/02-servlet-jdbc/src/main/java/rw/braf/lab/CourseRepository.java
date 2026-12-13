package rw.braf.lab;
import java.sql.*;
import java.util.Optional;
import org.h2.jdbcx.JdbcDataSource;
public final class CourseRepository {
    public Optional<String> find(String code) throws SQLException {
        // Use the web application classloader explicitly via the H2 DataSource.
        JdbcDataSource source=new JdbcDataSource();
        source.setURL("jdbc:h2:mem:");
        try (Connection c=source.getConnection(); Statement schema=c.createStatement()) {
            schema.execute("CREATE TABLE courses(code VARCHAR(20) PRIMARY KEY, title VARCHAR(100))");
            schema.execute("INSERT INTO courses VALUES ('WEB','Web Development'),('PHOTO','Photography')");
            try (PreparedStatement ps=c.prepareStatement("SELECT title FROM courses WHERE code=?")) {
                ps.setString(1,code);
                try(ResultSet rows=ps.executeQuery()) {return rows.next()?Optional.of(rows.getString(1)):Optional.empty();}
            }
        }
    }
}
