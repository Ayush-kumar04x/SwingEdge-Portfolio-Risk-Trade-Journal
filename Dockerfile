# Build stage
FROM maven:3.9.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline -B
COPY src ./src
RUN mvn clean package -DskipTests -B

# Runtime stage
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["sh", "-c", "if [ -n \"$DATABASE_URL\" ] && [ -z \"$SPRING_DATASOURCE_URL\" ]; then case \"$DATABASE_URL\" in mysql://*) driver=\"mysql\" ;; *) driver=\"postgresql\" ;; esac; proto_removed=\"${DATABASE_URL#*://}\"; creds=\"${proto_removed%%@*}\"; host_and_db=\"${proto_removed#*@}\"; export SPRING_DATASOURCE_USERNAME=\"${creds%%:*}\"; export SPRING_DATASOURCE_PASSWORD=\"${creds#*:}\"; export SPRING_DATASOURCE_URL=\"jdbc:${driver}://${host_and_db}\"; fi; exec java -Dserver.port=${PORT:-8080} -jar app.jar"]
