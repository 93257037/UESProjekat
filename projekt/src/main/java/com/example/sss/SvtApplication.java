package com.example.sss;

import com.example.sss.servisi.ElasticsearchServis;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class SvtApplication {

	public static void main(String[] args) {
		SpringApplication.run(SvtApplication.class, args);
	}


	@Bean
	public CommandLineRunner initElasticsearch(ElasticsearchServis elasticsearchServis) {
		return args -> {
			try {
				elasticsearchServis.createIndex();
				System.out.println("✅ Elasticsearch index initialized successfully");
			} catch (Exception e) {
				System.err.println("⚠️ Warning: Could not initialize Elasticsearch index: " + e.getMessage());
				System.err.println("Make sure Elasticsearch is running on http://localhost:9200");
			}
		};
	}

}
