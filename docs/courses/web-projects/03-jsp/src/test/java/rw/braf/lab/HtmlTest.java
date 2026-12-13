package rw.braf.lab;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
class HtmlTest {
    @Test void escapesUntrustedText(){assertEquals("&lt;tag&gt;&amp;&quot;&#39;",Html.escape("<tag>&\"'"));}
}
