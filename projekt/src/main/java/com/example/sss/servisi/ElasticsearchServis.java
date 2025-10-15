package com.example.sss.servisi;

import com.example.sss.model.CentarDocument;
import co.elastic.clients.elasticsearch.ElasticsearchClient;
import co.elastic.clients.elasticsearch._types.query_dsl.Query;
import co.elastic.clients.elasticsearch.core.IndexRequest;
import co.elastic.clients.elasticsearch.core.DeleteRequest;
import co.elastic.clients.elasticsearch.core.SearchRequest;
import co.elastic.clients.elasticsearch.core.SearchResponse;
import co.elastic.clients.elasticsearch.core.search.Hit;
import co.elastic.clients.elasticsearch.indices.CreateIndexRequest;
import co.elastic.clients.elasticsearch.indices.ExistsRequest;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

/**
 * Indeksiranje (dodavanje i update) dokumenta. Pretraga po nazivu, opisu i pdf sadrzaju kao tekstualnom polju. SerbianTextProcessor 
 * koristi stemovanje i normalizaciju i tokenizaciju.  
 */
@Service
public class ElasticsearchServis {

    @Autowired
    private ElasticsearchClient elasticsearchClient;

    @Autowired
    private SerbianTextProcessor serbianTextProcessor;

    @Value("${app.elasticsearch.index-name}")
    private String indexName;

    /**
     * Indeksiranje centra. Nova instanca dok i sva polja osim adrese prolaze kroz SerbianTextProcessor. Adresa ostaje ista. 
     * Ocjena, datum, discipline, i pdflink se direktno kopiraju. Na kraju se kreira IndexRequest i proseljduje se ES za cuvanje/update. 
     */
    public void indexCentar(CentarDocument centarDocument) throws IOException {
        CentarDocument processedDocument = new CentarDocument();
        processedDocument.setId(centarDocument.getId());
        
        processedDocument.setName(
            processTextField(centarDocument.getName())
        );
        processedDocument.setDescription(
            processTextField(centarDocument.getDescription())
        );
        processedDocument.setCity(
            processTextField(centarDocument.getCity())
        );
        processedDocument.setAddress(centarDocument.getAddress()); 
        
        processedDocument.setRating(centarDocument.getRating());
        processedDocument.setCreationDate(centarDocument.getCreationDate());
        processedDocument.setDisciplines(centarDocument.getDisciplines());
        processedDocument.setImageUrls(centarDocument.getImageUrls());
        processedDocument.setPdfUrl(centarDocument.getPdfUrl());
        
        if (centarDocument.getPdfContent() != null && !centarDocument.getPdfContent().isEmpty()) {
            processedDocument.setPdfContent(
                processTextField(centarDocument.getPdfContent())
            );
        }

        IndexRequest<CentarDocument> request = IndexRequest.of(i -> i
            .index(indexName)
            .id(processedDocument.getId().toString())
            .document(processedDocument)
        );

        elasticsearchClient.index(request);
    }


    private String processTextField(String text) {
        if (text == null || text.trim().isEmpty()) {
            return "";
        }
        return serbianTextProcessor.processForIndexing(text);
    }


    public void deleteCentar(Integer centarId) throws IOException {
        DeleteRequest request = DeleteRequest.of(d -> d
            .index(indexName)
            .id(centarId.toString())
        );

        elasticsearchClient.delete(request);
    }


    public List<CentarDocument> searchByName(String query) throws IOException {
        if (query == null || query.trim().isEmpty()) {
            return new ArrayList<>();
        }

        String processedQuery = serbianTextProcessor.processForSearch(query);
        
        if (processedQuery.isEmpty()) {
            return new ArrayList<>();
        }

        Query searchQuery = Query.of(q -> q
            .match(m -> m
                .field("name")
                .query(processedQuery)
            )
        );

        return executeSearch(searchQuery);
    }

 
    public List<CentarDocument> searchByDescription(String query) throws IOException {
        if (query == null || query.trim().isEmpty()) {
            return new ArrayList<>();
        }

        String processedQuery = serbianTextProcessor.processForSearch(query);
        
        if (processedQuery.isEmpty()) {
            return new ArrayList<>();
        }

        Query searchQuery = Query.of(q -> q
            .match(m -> m
                .field("description")
                .query(processedQuery)
            )
        );

        return executeSearch(searchQuery);
    }


    public List<CentarDocument> searchByPdfContent(String query) throws IOException {
        if (query == null || query.trim().isEmpty()) {
            return new ArrayList<>();
        }

        String processedQuery = serbianTextProcessor.processForSearch(query);
        
        if (processedQuery.isEmpty()) {
            return new ArrayList<>();
        }

        Query searchQuery = Query.of(q -> q
            .match(m -> m
                .field("pdfContent")
                .query(processedQuery)
            )
        );

        return executeSearch(searchQuery);
    }


    private List<CentarDocument> executeSearch(Query searchQuery) throws IOException {
        SearchRequest searchRequest = SearchRequest.of(s -> s
            .index(indexName)
            .query(searchQuery)
            .size(100)
        );

        SearchResponse<CentarDocument> response = elasticsearchClient.search(
            searchRequest, 
            CentarDocument.class
        );
        
        List<CentarDocument> results = new ArrayList<>();
        for (Hit<CentarDocument> hit : response.hits().hits()) {
            if (hit.source() != null) {
                results.add(hit.source());
            }
        }

        return results;
    }

  
    public void createIndex() throws IOException {
        boolean exists = elasticsearchClient.indices().exists(
            ExistsRequest.of(e -> e.index(indexName))
        ).value();

        if (!exists) {
            CreateIndexRequest createIndexRequest = CreateIndexRequest.of(c -> c
                .index(indexName)
                .settings(s -> s
                    .numberOfShards("1")
                    .numberOfReplicas("1")
                )
                .mappings(m -> m
                    .properties("id", p -> p.integer(i -> i))
                    .properties("name", p -> p.text(t -> t))
                    .properties("description", p -> p.text(t -> t))
                    .properties("city", p -> p.text(t -> t))
                    .properties("address", p -> p.text(t -> t))
                    .properties("rating", p -> p.double_(d -> d))
                    .properties("creationDate", p -> p.date(d -> d))
                    .properties("disciplines", p -> p.keyword(k -> k))
                    .properties("pdfContent", p -> p.text(t -> t))
                    .properties("imageUrls", p -> p.keyword(k -> k))
                    .properties("pdfUrl", p -> p.keyword(k -> k))
                )
            );

            elasticsearchClient.indices().create(createIndexRequest);
            System.out.println("Created index '" + indexName + "' with custom Serbian processing");
        }
    }
}
