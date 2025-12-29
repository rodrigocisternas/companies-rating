# Build stage
FROM maven:3.9.4-jdk-21-slim AS builder
WORKDIR /build

# Copy pom and mvn wrapper first to cache dependencies
COPY pom.xml mvnw mvnw.cmd /build/
# copy .mvn if present
COPY .mvn /build/.mvn

# Download dependencies (offline) to speed up subsequent builds
RUN mvn -N -B dependency:go-offline || true

# Copy source and build the application
COPY src /build/src
RUN mvn -B -DskipTests package

# Runtime stage
FROM eclipse-temurin:21-jre-jammy
WORKDIR /app
ARG JAR_FILE=target/*.jar
COPY --from=builder /build/target/*.jar /app/app.jar

EXPOSE 8098
ENV SPRING_PROFILES_ACTIVE=docker
ENTRYPOINT ["java","-jar","/app/app.jar"]
