package edu.sysu.market.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Value("${app.upload-dir:uploads}")
    private String uploadDir;

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        Path directory = Path.of(uploadDir).toAbsolutePath().normalize();

        try {
            // Create the directory before registering the handler. If it does not
            // exist yet, Path.toUri() may omit the trailing slash and Spring will
            // not resolve files below /uploads/** correctly.
            Files.createDirectories(directory);
        } catch (IOException e) {
            throw new IllegalStateException("无法创建图片上传目录: " + directory, e);
        }

        String location = directory.toUri().toString();
        if (!location.endsWith("/")) {
            location += "/";
        }

        registry.addResourceHandler("/uploads/**")
                .addResourceLocations(location);
    }
}
