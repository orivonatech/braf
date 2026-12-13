package rw.braf.lab;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.*;
import java.io.IOException;
@WebServlet("/details")
public class DetailsServlet extends HttpServlet {
    @Override protected void doGet(HttpServletRequest req,HttpServletResponse res) throws IOException,ServletException {
        String code=req.getParameter("code");
        boolean found="WEB".equals(code);
        req.setAttribute("title",found?"Web Development":"");
        req.setAttribute("found",found);
        if(!found)res.setStatus(404);
        req.getRequestDispatcher("/WEB-INF/details.jsp").forward(req,res);
    }
}
