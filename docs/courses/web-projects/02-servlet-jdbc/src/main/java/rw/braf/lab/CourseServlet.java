package rw.braf.lab;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.*;
import java.io.IOException;
import java.sql.SQLException;
@WebServlet("/course")
public class CourseServlet extends HttpServlet {
    private final CourseRepository courses=new CourseRepository();
    @Override protected void doGet(HttpServletRequest req,HttpServletResponse res) throws IOException {
        res.setContentType("text/plain;charset=UTF-8");
        String code=req.getParameter("code");
        if(code==null||!code.matches("[A-Z]{1,20}")) {res.setStatus(400);res.getWriter().print("Valid course code required");return;}
        try {
            var course=courses.find(code);
            if(course.isEmpty()) {res.setStatus(404);res.getWriter().print("Course not found");}
            else res.getWriter().print(course.get());
        } catch(SQLException e) {
            log("Local lab lookup failed",e);res.setStatus(500);res.getWriter().print("Unable to retrieve course");
        }
    }
}
