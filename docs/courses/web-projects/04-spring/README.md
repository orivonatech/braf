# Spring MVC registration prototype

Requirements: Java 17 and Maven. Run mvn clean package, then java -jar target/braf-spring-1.0.0.jar. Visit http://127.0.0.1:8004/register. Enter a fictional name and choose WEB. Try a blank name or invalid code. This is a stateless validation exercise: no account is created, and no data is persisted. The controller returns logical view names and Thymeleaf escapes text by default. Real registration requires authentication, authorization, CSRF protection and secure data storage. This lab deliberately does not implement actual registration. Stop with Ctrl+C.
