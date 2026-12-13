package rw.braf.lab;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpServletResponse;
@Controller
public class RegistrationController {
 @GetMapping("/register") String form(){return "register";}
 @PostMapping("/register") String validate(@RequestParam(defaultValue="") String name,@RequestParam(defaultValue="") String code,Model model,HttpServletResponse response){
  String trimmed=name.strip();
  if(trimmed.isEmpty()||trimmed.length()>100||!"WEB".equals(code)){
   response.setStatus(400);model.addAttribute("error","Enter a fictional name and choose Web Development.");return "register";
  }
  model.addAttribute("name",trimmed);return "result";
 }
}
