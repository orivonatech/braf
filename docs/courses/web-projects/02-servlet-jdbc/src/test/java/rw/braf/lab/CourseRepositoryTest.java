package rw.braf.lab;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
class CourseRepositoryTest {
    @Test void knownCourse() throws Exception {assertEquals("Web Development",new CourseRepository().find("WEB").orElseThrow());}
    @Test void unknownCourse() throws Exception {assertTrue(new CourseRepository().find("MISSING").isEmpty());}
    @Test void inputRemainsData() throws Exception {assertTrue(new CourseRepository().find("' OR '1'='1").isEmpty());}
}
